import Depense from "@/components/tabs/operation/depense";
import Revenue from "@/components/tabs/operation/revenue";
import Tous from "@/components/tabs/operation/tous";
import Transfert from "@/components/tabs/operation/transfert";
import {
  FieldsColors as COLORS,
  FieldsColors,
  FontSizes,
} from "@/constants/theme";
import { useStore } from "@/hooks/useStore";
import { Budget } from "@/models/budget";
import { Operation } from "@/models/operation";
import { Source } from "@/models/source";
import { getAllBudget } from "@/services/budget";
import { getAllOperation } from "@/services/operation";
import { getAllSources } from "@/services/source";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type OperationType = "spent" | "transfert" | "income";
export type FilterOperationType = OperationType | "all";

export default function OperationsScreen() {
  const { openNewOperationModal, setOperationType, operationType } = useStore();
  const refreshVersion = useStore((s) => s.refreshVersion);

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [operations, setOperations] = useState<Operation[]>([]);

  useEffect(() => {
    const allOperation = getAllOperation();
    const allBudget = getAllBudget();
    const allSource = getAllSources();
    setOperations(allOperation);
    setBudgets(allBudget);
    setSources(allSource);
  }, [refreshVersion]);

  const [activeTab, setActiveTab] =
    useState<FilterOperationType>(operationType);

  return (
    <>
      <SafeAreaView style={styles.container} edges={["top"]}>
        {/* Titre principal */}
        <Text style={styles.headerTitle}>Opérations</Text>

        {/* Onglets de filtrage (Toutes / Revenus / Dépenses) */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "all" && styles.activeTab]}
            onPress={() => {
              setActiveTab("all");
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "all" && styles.activeTabText,
              ]}
            >
              Toutes
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "income" && styles.activeTab]}
            onPress={() => {
              setActiveTab("income");
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "income" && styles.activeTabText,
              ]}
            >
              Revenus
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "spent" && styles.activeTab]}
            onPress={() => {
              setActiveTab("spent");
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "spent" && styles.activeTabText,
              ]}
            >
              Dépenses
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "transfert" && styles.activeTab]}
            onPress={() => {
              setActiveTab("transfert");
            }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "transfert" && styles.activeTabText,
              ]}
            >
              Transfert
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab == "all" && operations && budgets && (
          <Tous operations={operations} budgets={budgets} sources={sources} />
        )}
        {activeTab == "income" && (
          <Revenue operations={operations} sources={sources} />
        )}
        {activeTab == "spent" && (
          <Depense operations={operations} budgets={budgets} />
        )}
        {activeTab == "transfert" && <Transfert operations={operations} />}

        {/* Bouton Flottant (+) en bas à droite */}
        <TouchableOpacity
          style={styles.floatingButton}
          activeOpacity={0.85}
          onPress={() => {
            openNewOperationModal();
            setOperationType(activeTab == "all" ? "spent" : activeTab);
          }}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 140, // Espace pour ne pas être masqué par le bouton flottant
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.green,
    marginBottom: 16,
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#E6F2EC",
    borderRadius: 16,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: COLORS.green,
    shadowColor: COLORS.green,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: FontSizes.small,
    fontWeight: "500",
    color: "#557A68",
  },
  activeTabText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  floatingButton: {
    position: "absolute",
    bottom: 120,
    right: 24,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: FieldsColors.green,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: FieldsColors.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
});
