import db from "@/database/database";
import { Operation } from "@/models/operation";
import { generateId, getIdCurrentUser } from "@/utils";

export function insertOperation(operation: Operation): boolean {
  const id = generateId();
  try {
    const statement = db.prepareSync(
      `INSERT INTO operation (id, id_user, id_compte, id_source, id_budget, type_operation, 
      amount, date, description, from_transfert, to_transfert ) VALUES (?, ?, ?, ?, ?, ? , ?, ?, ?, ?, ?)`,
    );

    statement.executeSync([
      id,
      operation.id_user,
      operation.id_compte || "",
      operation.id_source || "",
      operation.id_budget || "",
      operation.type_operation,
      operation.amount,
      operation.date,
      operation.description || "",
      operation.from_transfert || "",
      operation.to_transfert || "",
    ]);

    statement.finalizeSync();

    console.log("Operation inséré avec succès !");
    return true;
  } catch (error) {
    console.error("Erreur lors de l'insertion du compte :", error);
    return false;
  }
}

export function getAllOperation(): Operation[] {
  const idUser = getIdCurrentUser();
  try {
    const operation = db.getAllSync(
      "SELECT * FROM operation WHERE id_user='" + idUser + "'",
    );
    return operation as Operation[];
  } catch (error) {
    console.error("Erreur lors de la récupération des opérations :", error);
    return [];
  }
}
