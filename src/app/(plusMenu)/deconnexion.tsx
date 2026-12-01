import { deleteDatabase, initDatabase } from "@/database/database";
import { handleLogout } from "@/utils";
import { useEffect } from "react";

export default function deconnexion() {
  useEffect(() => {
    setTimeout(() => {
      deleteDatabase();
    }, 1000);
    setTimeout(() => {
      initDatabase();
    }, 2000);
    setTimeout(() => {
      handleLogout();
    }, 3000);
  }, []);

  return <></>;
}
