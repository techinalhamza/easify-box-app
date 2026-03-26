import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ params, request }) => {
  await authenticate.admin(request);
  if (request.method !== "DELETE")
    return ({ error: "Method not allowed" }, { status: 405 });
  await prisma.basket.delete({ where: { id: params.basketId } });
  return { success: true };
};
