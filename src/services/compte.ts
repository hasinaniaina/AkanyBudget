import db from "@/database/database";
import { Compte } from "@/models/compte";
import { getIdCurrentUser } from "@/utils";

export function insertCompte(compte: Compte): boolean {
  try {
    const statement = db.prepareSync(
      "INSERT INTO compte (id, id_user, name, amount) VALUES (?, ?, ?, ?)",
    );

    statement.executeSync([
      compte.id!,
      compte.id_user,
      compte.name,
      compte.amount,
    ]);
    statement.finalizeSync();

    console.log("Compte inséré avec succès !");
    return true;
  } catch (error) {
    console.error("Erreur lors de l'insertion du compte :", error);
    return false;
  }
}

export function getAllComptes(): Compte[] {
  const idUser = getIdCurrentUser();
  try {
    const comptes = db.getAllSync(
      "SELECT * FROM compte WHERE id_user='" + idUser + "'",
    );
    return comptes as Compte[];
  } catch (error) {
    console.error("Erreur lors de la récupération des utilisateurs :", error);
    return [];
  }
}

export function updateCompte(compte: Compte): boolean {
  try {
    const statement = db.prepareSync(
      `UPDATE compte SET name = ?, amount = ? WHERE id = ?;`,
    );
    const result = statement.executeSync([
      compte.name,
      compte.amount,
      compte.id!,
    ]);
    statement.finalizeSync();

    return result.changes > 0;
  } catch (error) {
    console.error("Erreur lors de la mise à jour du compte :", error);
    return false;
  }
}
