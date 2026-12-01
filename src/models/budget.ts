import { Ionicons } from "@expo/vector-icons";

export interface Budget {
  id?: string;
  label: string;
  icon_background_color: string;
  icon: keyof typeof Ionicons.glyphMap;
  monthly_amount: string;
  unit_amount: string;
  unit: string;
  number: string;
  status: boolean;
  period: string;
  id_user?: string;
  limit_type: "exact" | "automatic";
}

export function isBudget(value: unknown): value is Budget {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;

  const hasValidOptionalIds =
    (obj.id === undefined || typeof obj.id === "string") &&
    (obj.id_user === undefined || typeof obj.id_user === "string");

  const hasValidIcon =
    typeof obj.icon === "string" && obj.icon in Ionicons.glyphMap;

  const hasValidLimitType =
    obj.limit_type === "exact" || obj.limit_type === "automatic";

  return (
    hasValidOptionalIds &&
    typeof obj.label === "string" &&
    typeof obj.icon_background_color === "string" &&
    hasValidIcon &&
    typeof obj.monthly_amount === "string" &&
    typeof obj.unit_amount === "string" &&
    typeof obj.unit === "string" &&
    typeof obj.number === "string" &&
    typeof obj.status === "boolean" &&
    typeof obj.period === "string" &&
    hasValidLimitType
  );
}
