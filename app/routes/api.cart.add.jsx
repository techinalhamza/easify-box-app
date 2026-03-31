export const action = async ({ request }) => {
  const { lines } = await request.json();

  const response = await fetch(
    `https://${process.env.SHOPIFY_STORE_DOMAIN}/api/2024-01/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token":
          process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
      },
      body: JSON.stringify({
        query: `
        mutation cartCreate($lines: [CartLineInput!]!) {
          cartCreate(input: { lines: $lines }) {
            cart {
              id
              checkoutUrl
            }
            userErrors {
              field
              message
            }
          }
        }
      `,
        variables: { lines },
      }),
    },
  );
  const data = await response.json();
  if (data.errors || data.data.cartCreate.userErrors.length) {
    console.error(
      "Cart creation error:",
      data.errors || data.data.cartCreate.userErrors,
    );
    return ({ error: "Failed to create cart" }, { status: 400 });
  }
  return { checkoutUrl: data.data.cartCreate.cart.checkoutUrl };
};
