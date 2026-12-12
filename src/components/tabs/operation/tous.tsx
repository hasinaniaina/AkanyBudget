import { FieldsColors, FontSizes } from "@/constants/theme";
import { Budget } from "@/models/budget";
import { Operation } from "@/models/operation";
import { Source } from "@/models/source";
import { formatAmount } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Types pour les opérations
interface OperationJoinOtherTableInterface {
  id: string;
  title: string;
  category: string;
  type: "spent" | "income" | "transfert";
  amount: string;
  date: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  description: string;
}

const initOperationJoinOtherTable: OperationJoinOtherTableInterface = {
  id: "",
  title: "",
  category: "",
  type: "income",
  amount: "",
  date: "",
  icon: "",
  iconBg: "",
  iconColor: FieldsColors.green,
  description: "",
};

export default function Tous({
  operations,
  budgets,
  sources,
}: {
  operations: Operation[];
  budgets: Budget[];
  sources: Source[];
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const { items, totalIncome, totalSpent, totalTransfert } = useMemo(() => {
    const list: OperationJoinOtherTableInterface[] = [];
    let spent = 0;
    let income = 0;
    let transfert = 0;

    for (const operation of operations) {
      // 1. Dépenses liées à un budget
      if (operation.type_operation === "spent") {
        const budget = budgets.find((b) => b.id === operation.id_budget);
        if (budget) {
          list.push({
            ...initOperationJoinOtherTable,
            id: operation.id,
            icon: budget.icon,
            iconBg: budget.icon_background_color,
            iconColor: "#FFF",
            amount: operation.amount,
            date: operation.date,
            type: operation.type_operation,
            title: budget.label,
            category: operation.label_compte ?? "",
            description: operation.description ?? "",
          });
        }
      }

      // 2. Revenus liés à une source
      if (operation.type_operation === "income") {
        const source = sources.find((s) => s.id === operation.id_source);
        if (source) {
          list.push({
            ...initOperationJoinOtherTable,
            id: operation.id,
            icon: source.icon_url,
            iconBg: FieldsColors.green,
            iconColor: "#FFF",
            amount: operation.amount,
            date: operation.date,
            type: operation.type_operation,
            title: source.label,
            category: operation.label_compte ?? "",
            description: operation.description ?? "",
          });
        }
      }

      // 3. Transferts entre comptes
      if (
        operation.type_operation === "transfert" &&
        operation.from_transfert &&
        operation.to_transfert
      ) {
        list.push({
          ...initOperationJoinOtherTable,
          id: operation.id,
          icon: "swap-horizontal-outline",
          iconBg: FieldsColors.blue,
          iconColor: "#FFF",
          amount: operation.amount,
          date: operation.date,
          type: operation.type_operation,
          title: "Transfert",
          category: operation.to_transfert,
          description: operation.description ?? "",
        });
      }
    }

    const q = searchQuery.trim().toLowerCase();
    const filtered = !q
      ? list
      : list.filter((item) => item.title.toLowerCase().includes(q));

    filtered.map((operation) => {
      if (operation.type == "income") {
        income += Number(operation.amount) || 0;
      }

      if (operation.type == "spent") {
        spent += Number(operation.amount) || 0;
      }

      if (operation.type == "transfert") {
        transfert += Number(operation.amount) || 0;
      }
    });

    return {
      items: filtered,
      totalIncome: income,
      totalSpent: spent,
      totalTransfert: transfert,
    };
  }, [operations, budgets, sources, searchQuery]);

  useEffect(() => {}, [searchQuery]);

  const renderItem = ({ item }: { item: OperationJoinOtherTableInterface }) => (
    <View style={styles.operationItem}>
      <View style={[styles.iconContainer, { backgroundColor: item.iconBg }]}>
        <Ionicons name={item.icon as any} size={20} color={item.iconColor} />
      </View>
      <View style={styles.operationInfo}>
        <Text style={styles.operationTitle}>{item.title}</Text>
        <Text style={styles.operationCategory}>{item.description}</Text>
      </View>
      <View style={styles.operationRight}>
        <Text
          style={[
            styles.operationAmount,
            item.type === "income" && styles.textGreen,
            item.type === "spent" && styles.textRed,
            item.type === "transfert" && { color: FieldsColors.text },
          ]}
        >
          {item.type === "income" && "+" + formatAmount(Number(item.amount))}
          {item.type === "spent" && "-" + formatAmount(Number(item.amount))}
          {item.type === "transfert" && formatAmount(Number(item.amount))}
        </Text>
        <Text style={styles.operationDate}>{item.date}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={18}
          color={FieldsColors.lightGreen}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher une opération..."
          placeholderTextColor="#86B5AA"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filtres déroulants (Comptes & Période) */}
      <View style={styles.filtersRow}>
        <TouchableOpacity style={styles.filterDropdown}>
          <Text style={styles.filterText}>Tous les comptes</Text>
          <Ionicons name="chevron-down" size={14} color={FieldsColors.green} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterDropdown}>
          <Text style={styles.filterText}>Cette année</Text>
          <Ionicons name="chevron-down" size={14} color={FieldsColors.green} />
        </TouchableOpacity>
      </View>

      {/* Résumé Cartes (Revenus / Dépenses) */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCardRevenu}>
          <Text style={styles.summaryLabelRevenu}>Revenus</Text>
          <Text style={styles.summaryAmountRevenu}>
            {formatAmount(totalIncome)}
          </Text>
        </View>

        <View style={styles.summaryCardDepense}>
          <Text style={styles.summaryLabelDepense}>Dépenses</Text>
          <Text style={styles.summaryAmountDepense}>
            {formatAmount(totalSpent)}
          </Text>
        </View>
      </View>

      {/* Section Dernières opérations */}
      <Text style={styles.sectionTitle}>Dernières opérations</Text>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.listContainer}>
          {items.map((item) => (
            <React.Fragment key={item.id}>
              {renderItem({ item })}
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: FieldsColors.background,
  },
  scrollContainer: {},
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D4E8DE",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSizes.small,
    color: "#333333",
  },
  filtersRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  filterDropdown: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D4E8DE",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  filterText: {
    fontSize: FontSizes.small,
    color: FieldsColors.green,
    fontWeight: "500",
  },
  summaryContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  summaryCardRevenu: {
    flex: 1,
    backgroundColor: FieldsColors.green,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#C8E6C9",
  },
  summaryLabelRevenu: {
    fontSize: 13,
    color: "#FFF",
    fontWeight: "600",
    marginBottom: 6,
  },
  summaryAmountRevenu: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFF",
  },
  summaryCardDepense: {
    flex: 1,
    backgroundColor: FieldsColors.red,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FFCDD2",
  },
  summaryLabelDepense: {
    fontSize: 13,
    color: "#FFF",
    fontWeight: "600",
    marginBottom: 6,
  },
  summaryAmountDepense: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFF",
  },
  sectionTitle: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: FieldsColors.green,
    marginBottom: 14,
  },
  listContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2ECE6",
  },
  operationItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F5F2",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  operationInfo: {
    flex: 1,
  },
  operationTitle: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: "#1A332B",
    marginBottom: 3,
  },
  operationCategory: {
    fontSize: FontSizes.xsmall,
    color: "#719082",
  },
  operationRight: {
    alignItems: "flex-end",
  },
  operationAmount: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    marginBottom: 3,
  },
  textGreen: {
    color: "#10A976",
  },
  textRed: {
    color: "#E53935",
  },
  operationDate: {
    fontSize: FontSizes.xsmall,
    color: "#86B5AA",
  },
});
