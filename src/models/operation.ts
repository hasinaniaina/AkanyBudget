interface Operation {
  id: string;
  id_user: string;
  id_source: string;
  id_budget: string;
  type_operation: "spent" | "transfert" | "income";
  date: string;
  description: string;
  from_transfert: string;
  to_transfert: string;
}
