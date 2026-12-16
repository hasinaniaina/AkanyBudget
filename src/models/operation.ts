type OperationType = "spent" | "transfert" | "income";
type FilterOperationType = OperationType | "all";

export interface Operation {
  id: string;
  id_user: string;
  id_compte: string;
  id_source: string;
  label_source: string;
  label_compte: string;
  id_budget: string;
  label_budget: string;
  type_operation: FilterOperationType;
  date: string;
  description: string;
  from_transfert?: string;
  to_transfert?: string;
  from_transfert_label?: string;
  to_transfert_label?: string;
  amount: string;
}

export function isOperation(value: unknown): value is Operation {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  const hasValidTypeOperation =
    obj.type_operation === "spent" ||
    obj.type_operation === "transfert" ||
    obj.type_operation === "income";

  const hasValidOptionalTransferFields =
    (obj.from_transfert === undefined ||
      typeof obj.from_transfert === "string") &&
    (obj.to_transfert === undefined || typeof obj.to_transfert === "string") &&
    (obj.from_transfert_label === undefined ||
      typeof obj.from_transfert_label === "string") &&
    (obj.to_transfert_label === undefined ||
      typeof obj.to_transfert_label === "string");

  return (
    typeof obj.id === "string" &&
    typeof obj.id_user === "string" &&
    typeof obj.id_compte === "string" &&
    typeof obj.id_source === "string" &&
    typeof obj.label_source === "string" &&
    typeof obj.label_compte === "string" &&
    typeof obj.id_budget === "string" &&
    typeof obj.label_budget === "string" &&
    hasValidTypeOperation &&
    typeof obj.date === "string" &&
    typeof obj.description === "string" &&
    hasValidOptionalTransferFields &&
    typeof obj.amount === "string"
  );
}
