import * as Crypto from "expo-crypto";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { getAllUsers, insertVerificationCode } from "./services/user";

export const phoneNumberRegex =
  /^(?:\+?261|0)(32|33|34|38|39|40|41|42|43|44|45|46|47|48|49)\d{7}$/;
export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export const getVerificationCode = () => {
  // Générer un code de vérification aléatoire à 6 chiffres
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  // Ici, vous pouvez ajouter la logique pour envoyer le code par e-mail ou SMS.
  insertVerificationCode(code);
  return code;
};

export const sendEmailInBackground = async ({
  email,
  code,
}: {
  email: string;
  code: string;
}) => {
  try {
    // Remplacez cette URL par l'adresse de votre propre serveur backend
    const response = await fetch(
      "http://192.168.1.118:3000/api/send-verification-email",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // 'Authorization': 'Bearer votre_token_si_necessaire'
        },
        body: JSON.stringify({
          to: email,
          subject: "Code de vérification - AkanyBudget",
          message: `Votre code de confirmation est : ${code}`,
        }),
      },
    );

    const data = await response.json();

    if (response.ok) {
      console.log("E-mail envoyé avec succès en arrière-plan !");
    } else {
      console.log("Erreur lors de l'envoi de l'e-mail :", data);
    }
  } catch (error) {
    console.error("Erreur réseau :", error);
  }
};

export function generateId(length: number = 32): string {
  // Génère des octets aléatoires et les convertit en chaîne hexadécimale
  const randomBytes = Crypto.getRandomBytes(length);
  const token = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return token;
}

// Fonction pour sauvegarder le token après authentification réussie
export async function saveUserSession(userId: string): Promise<boolean> {
  try {
    console.log(userId);

    // 1. Générer un jeton de session local unique
    const localSessionToken = Crypto.randomUUID();
    // 2. Le stocker de manière sécurisée sur le téléphone
    await SecureStore.setItemAsync("local_session_token", localSessionToken);
    await SecureStore.setItemAsync("logged_user_id", userId);

    console.log("Connecté hors ligne avec succès !");
    return true;
  } catch (error) {
    console.error("Erreur lors de la sauvegarde du token :", error);
    return false;
  }
}

export async function handleLogout() {
  await SecureStore.deleteItemAsync("local_session_token");
  await SecureStore.deleteItemAsync("logged_user_id");
  router.push("/(auth)/login");
  // Rediriger ensuite l'utilisateur vers l'écran de connexion
}

export async function getUserConnected(): Promise<boolean> {
  let userConnected = false;

  const localSessionToken = await SecureStore.getItemAsync(
    "local_session_token",
  );
  const userId = await SecureStore.getItemAsync("logged_user_id");

  if (localSessionToken != null && userId != null) {
    const users = getAllUsers();

    console.log(userId);

    if (users.length > 0) {
      users.map((user) => {
        if (user.id == userId) {
          userConnected = true;
        }
      });
    }
  }
  return userConnected;
}

export const formatDate = (rawDate: Date): string => {
  const day = String(rawDate.getDate()).padStart(2, "0");
  const month = String(rawDate.getMonth() + 1).padStart(2, "0");
  const year = rawDate.getFullYear();
  return `${day} / ${month} / ${year}`;
};

export const daysInThisMonth = () => {
  var now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
};

export function parseBoolean(
  value: string | boolean | null | undefined,
  defaultValue = true,
): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return defaultValue;

  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;

  return defaultValue;
}

export const formatAmount = (value: number, currency = "Ar"): string => {
  const formatted = Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${formatted} ${currency}`;
};

export function getIdCurrentUser() {
  return SecureStore.getItem("logged_user_id");
}

export function formatShortDate(input?: string | Date | number | null): string {
  if (!input) return "";

  let date: Date;

  if (input instanceof Date) {
    date = input;
  } else if (typeof input === "number") {
    date = new Date(input);
  } else {
    const trimmed = input.trim();

    // Cas 1 : déjà au format dd/mm/yyyy ou dd/mm/yy
    const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);

    if (slashMatch) {
      const dd = slashMatch[1].padStart(2, "0");
      const mm = slashMatch[2].padStart(2, "0");
      const yy = slashMatch[3];
      return `${dd}/${mm}/${yy}`;
    }

    // Cas 2 : format ISO YYYY-MM-DD (on évite le décalage de fuseau horaire UTC)
    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const yy = isoMatch[1];
      const mm = isoMatch[2];
      const dd = isoMatch[3];
      return `${dd}/${mm}/${yy}`;
    }

    // Cas 3 : chaîne Date standard ou ISO complet
    date = new Date(trimmed);
  }

  if (Number.isNaN(date.getTime())) {
    return String(input);
  }

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).slice(-2);

  return `${day}/${month}/${year}`;
}
