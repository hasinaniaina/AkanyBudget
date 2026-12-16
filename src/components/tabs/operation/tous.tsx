import MonthYearPicker from "@/components/ui/monthYearPicker";
import { DEFAULT_MONTHS_FR } from "@/constants/month";
import { FieldsColors, FontSizes } from "@/constants/theme";
import { Budget } from "@/models/budget";
import { Operation } from "@/models/operation";
import { Source } from "@/models/source";
import { formatAmount, formatShortDate } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Image,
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
  const [isDateYearPickerOpen, setIsDateYearPickerOpen] =
    useState<boolean>(false);

  const now = new Date();

  const currentPeriodConcerne =
    DEFAULT_MONTHS_FR[now.getMonth()] + " " + now.getFullYear();

  const [periodConcerne, setPeriodConcerne] = useState<string>(
    currentPeriodConcerne,
  );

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
            date: formatShortDate(operation.date),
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
            date: formatShortDate(operation.date),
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
          date: formatShortDate(operation.date),
          type: operation.type_operation,
          title: "Transfert",
          category: operation.to_transfert,
          description: operation.description ?? "",
        });
      }
    }

    const q = searchQuery.trim().toLowerCase();
    let filtered = !q
      ? list
      : list.filter((item) => item.title.toLowerCase().includes(q));

    const dateFilterSplited = periodConcerne.split(" ");
    const dateFilterYear = dateFilterSplited[1];
    const dateFilterMonth = DEFAULT_MONTHS_FR.indexOf(dateFilterSplited[0]);

    filtered = filtered.filter((items) => {
      const itemsDateSplited = formatShortDate(items.date).split("/");
      const itemsYear = itemsDateSplited[2];
      const itemsMonth = Number(itemsDateSplited[1]) - 1;

      if (itemsMonth === dateFilterMonth && itemsYear === dateFilterYear) {
        return items;
      }
    });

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
  }, [operations, budgets, sources, searchQuery, periodConcerne]);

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
      {/* Ligne : Période et nombre d'opérations */}
      <View style={styles.periodRow}>
        <TouchableOpacity
          style={styles.periodSelector}
          activeOpacity={0.7}
          onPress={() => setIsDateYearPickerOpen(true)}
        >
          <Text style={styles.periodLabel}>Période : </Text>
          <Text style={styles.periodValue}>{periodConcerne}</Text>
          <Ionicons
            name="chevron-down"
            size={14}
            color="#719082"
            style={styles.periodChevron}
          />
        </TouchableOpacity>
        <Text style={styles.operationsCountText}>
          {items.length}&nbsp;opération(s)
        </Text>

        <MonthYearPicker
          periodConcerne={periodConcerne}
          setPeriodConcerne={setPeriodConcerne}
          isOpen={isDateYearPickerOpen}
          setIsOpen={setIsDateYearPickerOpen}
        />
      </View>

      {/* Résumé Cartes (Revenus / Dépenses) */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCardRevenu}>
          <Text style={styles.summaryLabelRevenu}>Total des Revenus</Text>
          <Text style={styles.summaryAmountRevenu}>
            +&nbsp;{formatAmount(totalIncome)}
          </Text>
        </View>

        <View style={styles.summaryCardDepense}>
          <Text style={styles.summaryLabelDepense}>Total des Dépenses</Text>
          <Text style={styles.summaryAmountDepense}>
            -&nbsp;{formatAmount(totalSpent)}
          </Text>
        </View>
      </View>

      {/* Section Dernières opérations */}
      <Text style={styles.sectionTitle}>Dernières opérations</Text>

      {items.length > 0 ? (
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
      ) : (
        <View style={styles.emptyContainer}>
          {/* Remplace par <Image source={require('./assets/empty-budget.png')} style={styles.emptyImage} /> */}
          <View style={styles.illustrationPlaceholder}>
            <Image
              source={require("@/assets/images/empty-operation.png")}
              style={styles.emptyImage}
            />
          </View>
          <Text style={styles.emptyTitle}>Aucun Opération enregistré</Text>
          <Text style={styles.emptySubtitle}>
            Ta liste de opérations est vide
          </Text>
        </View>
      )}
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
  periodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2ECE7",
  },
  periodLabel: {
    fontSize: FontSizes.small,
    color: "#719082",
  },
  periodValue: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: FieldsColors.darkGreen,
  },
  periodChevron: {
    marginLeft: 6,
  },
  operationsCountText: {
    fontSize: FontSizes.small,
    color: "#719082",
    fontWeight: "500",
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
    fontSize: FontSizes.small,
    color: "#A3D9C9",
    fontWeight: "600",
    marginBottom: 6,
  },
  summaryAmountRevenu: {
    fontSize: FontSizes.large,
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
    fontSize: FontSizes.small,
    color: "#FFCDD2",
    fontWeight: "600",
    marginBottom: 6,
  },
  summaryAmountDepense: {
    fontSize: FontSizes.large,
    fontWeight: "bold",
    color: "#FFF",
  },
  sectionTitle: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: FieldsColors.green,
    marginBottom: 14,
  },
  listContainer: {},
  operationItem: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#EAF4F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 2,
    elevation: 1,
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

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 40,
  },
  illustrationPlaceholder: {
    width: 120,
    height: 110,
    borderRadius: 24,
    backgroundColor: "#EFF7F3",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyImage: {
    width: 150,
    height: 120,
    resizeMode: "contain",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#343A40",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13.5,
    color: "#7D868E",
  },
});
