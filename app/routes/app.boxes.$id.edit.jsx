import { Form, redirect, useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ params, request }) => {
  await authenticate.admin(request);
  const box = await prisma.box.findUnique({ where: { id: params.id } });
  if (!box) throw new Response("Not found", { status: 404 });
  return { box };
};

export const action = async ({ params, request }) => {
  await authenticate.admin(request);
  const formData = await request.formData();
  const title = formData.get("title");
  const description = formData.get("description");
  const status = formData.get("status");

  await prisma.box.update({
    where: { id: params.id },
    data: { title, description, status },
  });
  return redirect("/app/boxes");
};

export default function EditBox() {
  const { box } = useLoaderData();
  return (
    <s-page heading={`Edit > ${box.title}`} backAction="/app/boxes">
      <s-section gap="base">
        <Form method="post">
          <s-form-layout gap="base">
            <s-text-field
              label="Box title"
              name="title"
              defaultValue={box.title}
              required
            />
            <s-textarea
              label="Description"
              name="description"
              defaultValue={box.description || ""}
              rows={3}
            />
            <s-select
              label="Status"
              name="status"
              value={box.status || "draft"}
            >
              <s-option value="draft">draft</s-option>
              <s-option value="active">active</s-option>
            </s-select>
            <s-button type="submit" variant="primary">
              Save changes
            </s-button>
          </s-form-layout>
        </Form>
        <s-section gap="base">
          <s-heading>Global Products</s-heading>
          <s-paragraph>
            Select products available for this box (same for all baskets).
          </s-paragraph>
          <s-button href={`/app/boxes/${box.id}/products`}>
            Manage products
          </s-button>
        </s-section>

        <s-section gap="base">
          <s-heading>Baskets (3 fixed)</s-heading>
          <s-paragraph>
            Define the three baskets (tiers) for this box.
          </s-paragraph>
          <s-button href={`/app/boxes/${box.id}/baskets`}>
            Manage baskets
          </s-button>
        </s-section>
      </s-section>
    </s-page>
  );
}
