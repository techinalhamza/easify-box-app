import { useLoaderData } from "react-router";
import { useState } from "react";
import prisma from "../db.server";
import { fetchProductVariants } from "../utils/storefront.server";

export const loader = async ({ params }) => {
  console.log(params ,"params")
  const box = await prisma.box.findFirst({
    where: { slug: params.slug, status: "active" },
    include: { baskets: { orderBy: { order: "asc" } } },
  });
  if (!box) {
    throw new Response("Box not found", { status: 404 });
  }

  // Get global product variant GIDs
  const productGids = box.productGids ? JSON.parse(box.productGids) : [];
  // console.log(productGids)
  let variants = [];
  if (productGids.length) {
    try {
      variants = await fetchProductVariants(productGids);
    } catch (err) {
      console.error("Failed to fetch product variants:", err);
      // still render but with empty variants or show error?
    }
  }

  return { box, variants };
};
export default function BoxBuilder() {
  const { box, variants } = useLoaderData();
  const [step, setStep] = useState(1);
  const [selectedBasket, setSelectedBasket] = useState(null);
  const [selections, setSelections] = useState({}); // key: variant id, value: true/false
  const [addingToCart, setAddingToCart] = useState(false);
// console.log(box, variants)


 const allVariants = variants.flatMap((product) =>
   (product.variants?.edges || []).map(({ node }) => ({
     id: node.id,
     title: node.title,
     priceV2: node.price,
     product: {
       title: product.title,
       images: product.images,
     },
   })),
 );
// console.log(allVariants, "allVariants");

  // Step 1: Basket selection
  if (step === 1) {
    return (
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        <h1>{box.title}</h1>
        <p>{box.description}</p>
        <h2>Choose your basket</h2>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          {box.baskets.map((basket) => (
            <button
              key={basket.id}
              onClick={() => {
                setSelectedBasket(basket);
                setStep(2);
              }}
              style={{
                border: "1px solid #ccc",
                padding: "1rem",
                borderRadius: "8px",
                background: "white",
                cursor: "pointer",
                flex: "1 1 200px",
                textAlign: "center",
              }}
            >
              {basket.imageUrl && (
                <img
                  src={basket.imageUrl}
                  alt={basket.name}
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    marginBottom: "0.5rem",
                  }}
                />
              )}
              <h3>{basket.name}</h3>
              <p>{basket.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Step 2: Product selection for chosen basket
  if (step === 2 && selectedBasket) {
    const min = selectedBasket.minSelect;
    const max = selectedBasket.maxSelect;
    const currentCount = Object.values(selections).filter(Boolean).length;

    const toggleProduct = (variantId) => {
      if (selections[variantId]) {
        const newSelections = { ...selections };
        delete newSelections[variantId];
        setSelections(newSelections);
      } else {
        if (currentCount < max) {
          setSelections({ ...selections, [variantId]: true });
        }
      }
    };

    return (
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        <h2>{selectedBasket.name}</h2>
        <p>
          Select {min} to {max} products
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {allVariants.map((variant) => {
            const imageUrl =
              variant.product?.images?.edges?.[0]?.node?.url || "";

            const price = variant.priceV2?.amount || "0";
            const currency = variant.priceV2?.currencyCode || "PKR";

            return (
              <div
                key={variant.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  border: "1px solid #eee",
                  borderRadius: "8px",
                  padding: "1rem",
                }}
              >
                <input
                  type="checkbox"
                  checked={!!selections[variant.id]}
                  onChange={() => toggleProduct(variant.id)}
                  disabled={!selections[variant.id] && currentCount >= max}
                />

                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt={variant.product.title}
                    style={{
                      width: "70px",
                      height: "70px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                )}

                <div>
                  <strong>{variant.product.title}</strong>
                  <div>{variant.title}</div>
                  <div>
                    {price} {currency}
                  </div>
                </div>
              </div>
            );
          })}
         
        </div>
        <div style={{ marginTop: "2rem" }}>
          <button
            onClick={() => setStep(3)}
            disabled={currentCount < min || currentCount > max}
          >
            Review
          </button>
        </div>
      </div>
    );
  }

  // Step 3: Review and add to cart
  if (step === 3 && selectedBasket) {
    const selectedVariants = allVariants.filter((v) => selections[v.id]);
    const total = selectedVariants.reduce(
      (sum, v) => sum + parseFloat(v.priceV2.amount),
      0,
    );
    let finalPrice = total;
    console.log(selectedBasket, "selectedBasket.price", total, "total");
    if (selectedBasket.isFree) {
      finalPrice = 0;
    } else if (selectedBasket.price) {
      finalPrice = selectedBasket.price;
    } else if (selectedBasket.discountType && selectedBasket.discountValue) {
      if (selectedBasket.discountType === "percentage") {
        finalPrice = total * (1 - selectedBasket.discountValue / 100);
      } else if (selectedBasket.discountType === "fixed") {
        finalPrice = total - selectedBasket.discountValue;
      }
    }
    finalPrice = Math.max(0, finalPrice);

    const addToCart = async () => {
      setAddingToCart(true);
      // Build line items: each variant with quantity 1, and attributes
      const lines = selectedVariants.map((v) => ({
        merchandiseId: v.id,
        quantity: 1,
        attributes: [
          { key: "_box_id", value: box.id },
          { key: "_basket_id", value: selectedBasket.id },
        ],
      }));
      try {
        const response = await fetch("/api/cart/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lines }),
        });
        const data = await response.json();
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        } else {
          alert("Error adding to cart");
          setAddingToCart(false);
        }
      } catch (err) {
        console.error(err);
        alert("Error adding to cart");
        setAddingToCart(false);
      }
    };

    return (
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        <h2>Review your box</h2>
        <ul>
          {selectedVariants.map((v) => (
            <li key={v.id}>
              {v.product.title} - {v.title} - {v.priceV2.amount}{" "}
              {v.priceV2.currencyCode}
            </li>
          ))}
        </ul>
        <p>
          Total: {finalPrice.toFixed(2)}{" "}
          {selectedVariants[0]?.priceV2.currencyCode || "USD"}
        </p>
        <button onClick={addToCart} disabled={addingToCart}>
          {addingToCart ? "Adding..." : "Add to cart"}
        </button>
      </div>
    );
  }

  return null;
}
