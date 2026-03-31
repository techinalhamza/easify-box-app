import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  const boxes = await prisma.box.findMany({ orderBy: { createdAt: "desc" } });
  return { boxes };
};

export default function BoxesIndex() {
  const { boxes } = useLoaderData();
  return (
    <s-page heading="Boxes">
      <s-button slot="primary-action" variant="primary" href="/app/boxes/new">
        Create new box
      </s-button>
      {boxes.length === 0 ? (
        <s-empty-state heading="No boxes yet">
          <s-paragraph>Start building your first box.</s-paragraph>
          <s-button variant="primary" href="/app/boxes/new">
            Create your first box
          </s-button>
        </s-empty-state>
      ) : (
        <s-section
          gridTemplateColumns="@container (inline-size > 400px) 1fr 1fr 1fr, 1fr"
          gap="base"
        >
          <s-table>
            <s-table-header-row>
              <s-table-header listSlot="primary">Basket Name</s-table-header>
              <s-table-header listSlot="inline">Status</s-table-header>
              <s-table-header listSlot="labeled">Action</s-table-header>
            </s-table-header-row>
            <s-table-body>
              {boxes.map((box) => (
                <s-table-row>
                  <s-table-cell>{box.title}</s-table-cell>
                  <s-table-cell>
                    <s-badge
                      tone={box.status == "active" ? "success" : "warning"}
                    >
                      {box.status}
                    </s-badge>
                  </s-table-cell>
                  <s-table-cell>
                    <s-button
                      variant="primary"
                      href={`/app/boxes/${box.id}/edit`}
                    >
                      edit
                    </s-button>
                  </s-table-cell>
                </s-table-row>
              ))}
            </s-table-body>
          </s-table>
        </s-section>
      )}
    </s-page>
  );
}
