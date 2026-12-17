import db from "@/database/database";
import { Patrimoine } from "@/models/patrimoine";
import { getIdCurrentUser } from "@/utils";

export function insertPatrimoine(patrimoine: Patrimoine): boolean {
  try {
    const statement = db.prepareSync(
      "INSERT INTO initAssets (id, id_user, name, amount) VALUES (?, ?, ?, ?)",
    );

    statement.executeSync([
      patrimoine.id!,
      patrimoine.id_user,
      patrimoine.name,
      patrimoine.amount,
    ]);
    statement.finalizeSync();

    console.log("Compte inséré avec succès !");
    return true;
  } catch (error) {
    console.error("Erreur lors de l'insertion du compte :", error);
    return false;
  }
}

export function getAllPatrimoine(): Patrimoine[] {
  const idUser = getIdCurrentUser();
  try {
    const patrimoines = db.getAllSync(
      "SELECT * FROM initAssets WHERE id_user='" + idUser + "'",
    );
    return patrimoines as Patrimoine[];
  } catch (error) {
    console.error("Erreur lors de la récupération des patrimoines :", error);
    return [];
  }
}

export function updatePatrimoine(patrimoine: Patrimoine): boolean {
  try {
    const statement = db.prepareSync(
      `UPDATE initAssets SET name = ?, amount = ? WHERE id = ?;`,
    );
    const result = statement.executeSync([
      patrimoine.name,
      patrimoine.amount,
      patrimoine.id!,
    ]);
    statement.finalizeSync();

    return result.changes > 0;
  } catch (error) {
    console.error("Erreur lors de la mise à jour du compte :", error);
    return false;
  }
}
