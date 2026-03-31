import { Form, redirect, useLoaderData, useActionData } from "react-router";
import { useState } from "react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ params, request }) => {
  await authenticate.admin(request);
  const box = await prisma.box.findUnique({
    where: { id: params.id },
    select: { id: true, productGids: true },
  });
  if (!box) throw new Response("Not found", { status: 404 });
  const existingGids = box.productGids ? JSON.parse(box.productGids) : [];
  return { box, existingGids };
};

export const action = async ({ params, request }) => {
  await authenticate.admin(request);
  const formData = await request.formData();
  const productGids = JSON.parse(formData.get("productGids") || "[]");

  await prisma.box.update({
    where: { id: params.id },
    data: { productGids: JSON.stringify(productGids) },
  });
  return redirect(`/app/boxes/${params.id}/edit`);
};

export default function ManageProducts() {
  const { box, existingGids } = useLoaderData();
  const actionData = useActionData();
  const [selectedGids, setSelectedGids] = useState(existingGids);

  const openProductPicker = async () => {
    try {
      // Open Shopify's resource picker (requires App Bridge)
      const selected = await window.shopify.resourcePicker({
        type: "product",
        multiple: true, // allow multiple selection
        // Optional: if you want to select variants instead of whole products:
        // type: "variant",
        // multiple: true,
      });

      if (selected && selected.length > 0) {
        // Extract the GID from each selected product
        const newGids = selected.map((product) => product.id);
        // Merge with existing (or replace completely)
        setSelectedGids(newGids);
      }
    } catch (error) {
      console.error("Error in resource picker:", error);
    }
  };

  return (
    <s-page title="Global products" backAction={`/app/boxes/${box.id}/edit`}>
      <s-card>
        <Form method="post">
          <input
            type="hidden"
            name="productGids"
            value={JSON.stringify(selectedGids)}
          />

          <s-stack direction="block" gap="base">
            <s-button onClick={openProductPicker} variant="secondary">
              Select products
            </s-button>

            {selectedGids.length > 0 && (
              <s-box
                padding="base"
                borderWidth="base"
                borderRadius="base"
                background="subdued"
              >
                <s-heading as="h4">Selected products</s-heading>
                <s-stack direction="block" gap="tight">
                  {selectedGids.map((gid) => (
                    <s-stack key={gid} alignment="center" distribution="fill">
                      <s-text>{gid}</s-text>
                      <s-button
                        size="small"
                        variant="monochrome"
                        onClick={() =>
                          setSelectedGids(
                            selectedGids.filter((id) => id !== gid),
                          )
                        }
                      >
                        Remove
                      </s-button>
                    </s-stack>
                  ))}
                </s-stack>
              </s-box>
            )}

            {actionData?.error && (
              <s-banner tone="critical">
                <s-paragraph>{actionData.error}</s-paragraph>
              </s-banner>
            )}

            <s-button type="submit" variant="primary">
              Save products
            </s-button>
          </s-stack>
        </Form>
      </s-card>
    </s-page>
  );
}
