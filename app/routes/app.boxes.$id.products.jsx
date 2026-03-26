import { Form, redirect, useLoaderData, useActionData } from "react-router";
import { useState } from "react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import ProductPicker from "../components/ProductPicker";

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

  return (
    <s-page title="Global products" backAction={`/app/boxes/${box.id}/edit`}>
      <s-card>
        <Form method="post">
          <input
            type="hidden"
            name="productGids"
            value={JSON.stringify(selectedGids)}
          />
          <ProductPicker
            selectedIds={selectedGids}
            onChange={setSelectedGids}
          />
          {actionData?.error && (
            <s-banner tone="critical">
              <s-paragraph>{actionData.error}</s-paragraph>
            </s-banner>
          )}
          <s-button type="submit" variant="primary">
            Save products
          </s-button>
        </Form>
      </s-card>
    </s-page>
  );
}
