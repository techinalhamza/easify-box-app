export async function fetchProductVariants(gids) {
  console.log(gids, "gids")
console.log(process.env.SHOPIFY_STORE_DOMAIN, "asdfa");
console.log(process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN, "asdfa");
    // gids is an array of variant GIDs like "gid://shopify/ProductVariant/123"
  const query = `
  query getProducts($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product {
        id
        title
        images(first: 1) {
          edges {
            node {
              url
            }
          }
        }
        variants(first: 10) {
          edges {
            node {
              id
              title
              price {
                amount
                currencyCode
              }
            }
          }
        }
      }
    }
  }
`;

  const response = await fetch(
    `https://${process.env.SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token":
          process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
      },
      body: JSON.stringify({ query, variables: { ids: gids } }),
    },
  );
  const json = await response.json();
  console.log(json,"json")
  if (json.errors) {
    console.error("Storefront API errors:", json.errors);
    throw new Error("Failed to fetch product details");
  }
  return json.data.nodes;
}
