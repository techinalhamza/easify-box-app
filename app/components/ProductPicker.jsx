import { useState, useEffect } from "react";

export default function ProductPicker({ selectedIds = [], onChange }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.length >= 2) {
        setLoading(true);
        fetch(`/api/products/search?q=${encodeURIComponent(searchQuery)}`)
          .then((res) => res.json())
          .then((data) => {
            setResults(data.products);
            setLoading(false);
          })
          .catch((err) => {
            console.error("Search error:", err);
            setResults([]);
          })
          .finally(() => setLoading(false));
      } else {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const addProduct = (product) => {
    const variantGid = product.variants[0]?.id;
    if (variantGid && !selectedIds.includes(variantGid)) {
      onChange([...selectedIds, variantGid]);
    }
  };

  const removeProduct = (gid) => {
    onChange(selectedIds.filter((id) => id !== gid));
  };

  return (
    <s-stack direction="block" gap="base">
      <s-section gap="base">
        <s-text-field
          label="Search products"
          value={searchQuery}
          onChange={(val) => setSearchQuery(val)}
          placeholder="Type product name..."
          autoComplete="off"
        />
      </s-section>
      {loading && <s-text tone="subdued">Searching...</s-text>}
      {results.length > 0 && (
        <s-box
          padding="base"
          borderWidth="base"
          borderRadius="base"
          background="subdued"
        >
          <s-stack direction="block" gap="tight">
            {results.map((product) => (
              <s-stack key={product.id} alignment="center" distribution="fill">
                <s-text>{product.title}</s-text>
                <s-button
                  size="small"
                  variant="secondary"
                  onClick={() => addProduct(product)}
                >
                  Add
                </s-button>
              </s-stack>
            ))}
          </s-stack>
        </s-box>
      )}
      {selectedIds.length > 0 && (
        <s-box
          padding="base"
          borderWidth="base"
          borderRadius="base"
          background="subdued"
        >
          <s-heading as="h4">Selected products</s-heading>
          <s-stack direction="block" gap="tight">
            {selectedIds.map((gid) => (
              <s-stack key={gid} alignment="center" distribution="fill">
                <s-text>{gid}</s-text>
                <s-button
                  size="small"
                  variant="monochrome"
                  onClick={() => removeProduct(gid)}
                >
                  Remove
                </s-button>
              </s-stack>
            ))}
          </s-stack>
        </s-box>
      )}
    </s-stack>
  );
}
