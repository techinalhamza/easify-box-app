import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const url = new URL(request.url);
  const query = url.searchParams.get("q") || "";

  if (!query) {
    return { products: [] };
  }

  try {
    const response = await admin.graphql(
      `#graphql
        query searchProducts($query: String!) {
          products(first: 20, query: $query) {
            edges {
              node {
                id
                title
                variants(first: 10) {
                  edges {
                    node {
                      id
                      title
                      price
                    }
                  }
                }
              }
            }
          }
        }
      `,
      { variables: { query } },
    );

    const data = await response.json();
    console.log("Search results:", data); // Check terminal

    const products =
      data.data?.products?.edges.map((edge) => ({
        id: edge.node.id,
        title: edge.node.title,
        variants: edge.node.variants.edges.map((v) => ({
          id: v.node.id,
          title: v.node.title,
          price: v.node.price,
        })),
      })) || [];

    return { products };
  } catch (error) {
    console.error("Product search error:", error);
    return { products: [], error: error.message };
  }
};
