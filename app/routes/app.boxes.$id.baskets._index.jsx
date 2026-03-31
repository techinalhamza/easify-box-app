import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ params, request }) => {
  await authenticate.admin(request);
  const box = await prisma.box.findUnique({
    where: { id: params.id },
    include: { baskets: { orderBy: { order: "asc" } } },
  });
  if (!box) throw new Response("Not found", { status: 404 });
  return { box };
};

export default function BasketsList() {
  const { box } = useLoaderData();
  const canAdd = box.baskets.length < 3;

  return (
    <s-page
      heading={`Baskets for “${box.title}”`}
      backAction={`/app/boxes/${box.id}/edit`}
    >
      <s-card>
        {box.baskets.length === 0 ? (
          <s-empty-state heading="No baskets yet">
            <s-paragraph>Create up to 3 baskets for your box.</s-paragraph>
          </s-empty-state>
        ) : (
          <>
            <s-table>
              <s-table-header-row>
                <s-table-header listSlot="primary">Basket Name</s-table-header>
                <s-table-header listSlot="inline">Order</s-table-header>
                <s-table-header listSlot="labeled">Action</s-table-header>
              </s-table-header-row>
              <s-table-body>
                {box.baskets.map((box) => (
                  <s-table-row>
                    <s-table-cell>{box.name}</s-table-cell>
                    <s-table-cell>{box.order}</s-table-cell>
                    <s-table-cell>
                      <s-button-group>
                        <s-button
                          slot="secondary-actions"
                          href={`/app/boxes/${box.id}/baskets/${box.id}/edit`}
                        >
                          Edit
                        </s-button>
                        <s-button
                          slot="secondary-actions"
                          tone="critical"
                          onClick={() => {
                            if (confirm("Delete this basket?"))
                              fetch(`/api/baskets/${box.id}`, {
                                method: "DELETE",
                              }).then(() => window.location.reload());
                          }}
                        >
                          Delete
                        </s-button>
                      </s-button-group>
                    </s-table-cell>
                  </s-table-row>
                ))}
              </s-table-body>
            </s-table>
            {/* <s-resource-list>
              {box.baskets.map((basket) => (
                <s-resource-list-item key={basket.id}>
                  <s-stack distribution="fill" alignment="center">
                    <s-text variant="bodyMd" fontWeight="bold">
                      {basket.order}. {basket.name}
                    </s-text>
                    <s-stack gap="tight">
                      <s-button
                        variant="secondary"
                        href={`/app/boxes/${box.id}/baskets/${basket.id}/edit`}
                      >
                        Edit
                      </s-button>
                      <s-button
                        variant="monochrome"
                        onClick={() => {
                          if (confirm("Delete this basket?"))
                            fetch(`/api/baskets/${basket.id}`, {
                              method: "DELETE",
                            }).then(() => window.location.reload());
                        }}
                      >
                        Delete
                      </s-button>
                    </s-stack>
                  </s-stack>
                </s-resource-list-item>
              ))}
            </s-resource-list> */}
          </>
        )}
      </s-card>
      {canAdd && (
        <s-button slot="primary-action" variant="primary" href={`/app/boxes/${box.id}/baskets/new`}>
          Add basket
        </s-button>
      )}
    </s-page>
  );
}
