import { Form, useActionData, useNavigation } from "react-router";

export default function BasketForm({ basket, boxId, nextOrder }) {
  const actionData = useActionData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <s-page
      title={basket ? "Edit basket" : "Add basket"}
      backAction={`/app/boxes/${boxId}/baskets`}
    >
        <s-card>
      <s-section>
          <Form method="post">
            <s-form-layout>
              <s-text-field
                label="Basket name"
                name="name"
                defaultValue={basket?.name}
                required
              />
              <s-textarea
                label="Description"
                name="description"
                defaultValue={basket?.description}
                rows={2}
              />
              <s-text-field
                label="Image URL"
                name="imageUrl"
                defaultValue={basket?.imageUrl || ""}
                helpText="Optional: URL of an image"
              />
              <s-text-field
                label="Order"
                name="order"
                type="number"
                defaultValue={basket?.order || nextOrder}
                required
              />
              <s-text-field
                label="Min products"
                name="minSelect"
                type="number"
                defaultValue={basket?.minSelect || 1}
                required
              />
              <s-text-field
                label="Max products"
                name="maxSelect"
                type="number"
                defaultValue={basket?.maxSelect || 5}
                required
              />
              {/* <s-select
              label="Discount type"
              name="discountType"
              options={[
                { label: "None", value: "" },
                { label: "Percentage", value: "percentage" },
                { label: "Fixed amount", value: "" },
              ]}
              value={basket?.discountType || ""}
            /> */}
              <s-select
                label="Discount type"
                name="discountType"
                value={basket?.discountType || ""}
              >
                <s-option value="">None</s-option>
                <s-option value="percentage">Percentage</s-option>
                <s-option value="fixed">Fixed amount</s-option>
              </s-select>
              <s-text-field
                label="Discount value"
                name="discountValue"
                type="number"
                defaultValue={basket?.discountValue || ""}
                placeholder="e.g., 10 for 10% or $10"
              />
              <s-text-field
                label="Custom price (optional)"
                name="price"
                type="number"
                defaultValue={basket?.price || ""}
                helpText="Overrides sum of selected products"
              />
              <s-checkbox
                label="This basket is free"
                name="isFree"
                defaultChecked={basket?.isFree || false}
                helpText="If checked, customer pays nothing for this basket"
              />

              {actionData?.error && (
                <s-banner tone="critical">
                  <s-paragraph>{actionData.error}</s-paragraph>
                </s-banner>
              )}
              <s-button type="submit" variant="primary" loading={isSubmitting}>
                {basket ? "Update basket" : "Create basket"}
              </s-button>
            </s-form-layout>
          </Form>
      </s-section>
        </s-card>
    </s-page>
  );
}
