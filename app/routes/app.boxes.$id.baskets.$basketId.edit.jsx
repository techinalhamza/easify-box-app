import { redirect, useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import BasketForm from "../components/BasketForm";

export const loader = async ({ params, request }) => {
  await authenticate.admin(request);
  const basket = await prisma.basket.findFirst({
    where: { id: params.basketId, boxId: params.id },
  });
  if (!basket) throw new Response("Not found", { status: 404 });
  return { basket };
};

export const action = async ({ params, request }) => {
  await authenticate.admin(request);
  const formData = await request.formData();
  const name = formData.get("name");
  const description = formData.get("description");
  const imageUrl = formData.get("imageUrl");
  const minSelect = parseInt(formData.get("minSelect") || "1");
  const maxSelect = parseInt(formData.get("maxSelect") || "1");
  const discountType = formData.get("discountType") || null;
  const discountValue = formData.get("discountValue")
    ? parseFloat(formData.get("discountValue"))
    : null;
  const price = formData.get("price")
    ? parseFloat(formData.get("price"))
    : null;
  const isFree = formData.get("isFree") === "on";
  const order = parseInt(formData.get("order") || "1");

  if (!name) return { error: "Name is required" };
  if (minSelect < 1) return { error: "Min select must be at least 1" };
  if (maxSelect < minSelect)
    return { error: "Max select cannot be less than min select" };

  await prisma.basket.update({
    where: { id: params.basketId },
    data: {
      name,
      description,
      imageUrl,
      minSelect,
      maxSelect,
      discountType,
      discountValue,
      price,
      isFree,
      order,
    },
  });
  return redirect(`/app/boxes/${params.id}/baskets`);
};

export default function EditBasket() {
  const { basket } = useLoaderData();
  return <BasketForm basket={basket} boxId={basket.boxId} />;
}
