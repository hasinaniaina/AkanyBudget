import MonthYearPicker from "@/components/ui/monthYearPicker";
import { DEFAULT_MONTHS_FR } from "@/constants/month";
import { FieldsColors, FontSizes } from "@/constants/theme";
import { Operation } from "@/models/operation";
import { formatAmount, formatShortDate } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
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

export default function Transfert({ operations }: { operations: Operation[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDateYearPickerOpen, setIsDateYearPickerOpen] =
    useState<boolean>(false);

  const now = new Date();

  const currentPeriodConcerne =
    DEFAULT_MONTHS_FR[now.getMonth()] + " " + now.getFullYear();

  const [periodConcerne, setPeriodConcerne] = useState<string>(
    currentPeriodConcerne,
  );

  const { items, totalTransfert } = useMemo(() => {
    const list: OperationJoinOtherTableInterface[] = [];
    let spent = 0;
    let income = 0;
    let transfert = 0;

    for (const operation of operations) {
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
  }, [operations, searchQuery, periodConcerne]);
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={FontSizes.small}
          color="#719082"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher une opération..."
          placeholderTextColor="#9EB3A8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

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
          {items.length}&nbsp;opérations
        </Text>

        <MonthYearPicker
          periodConcerne={periodConcerne}
          setPeriodConcerne={setPeriodConcerne}
          isOpen={isDateYearPickerOpen}
          setIsOpen={setIsDateYearPickerOpen}
        />
      </View>

      {/* --- LISTE DES transfert --- */}
      {items.length > 0 ? (
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View>
            {items.map((item) => (
              <View style={styles.transactionCard}>
                <View
                  style={[styles.transIconBg, { backgroundColor: "#e4f1fcff" }]}
                >
                  <Ionicons
                    name={item.icon as keyof typeof Ionicons.glyphMap}
                    size={18}
                    color="#7392f8ff"
                  />
                </View>
                <View style={styles.transInfo}>
                  <Text style={styles.transTitle}>{item.title}</Text>
                  <Text style={styles.transDate}>{item.description}</Text>
                </View>
                <Text style={styles.amountBlue}>
                  -&nbsp;{formatAmount(Number(item.amount))}
                </Text>
              </View>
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
          <Text style={styles.emptyTitle}>Aucun transferts enregistré</Text>
          <Text style={styles.emptySubtitle}>
            Ta liste de transfet est vide
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F3F9F6", // Fond vert très clair AkanyBudget
  },
  scrollContainer: {},
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2ECE7",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSizes.small,
    color: "#1A332B",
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
    color: FieldsColors.green,
  },
  periodChevron: {
    marginLeft: 6,
  },
  operationsCountText: {
    fontSize: FontSizes.small,
    color: FieldsColors.text,
    fontWeight: "500",
  },
  totalCard: {
    backgroundColor: FieldsColors.red, // Rouge/Rose caractéristique des dépenses
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: FieldsColors.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  totalCardLabel: {
    fontSize: FontSizes.small,
    color: "#FFCDD2",
    marginBottom: 6,
    fontWeight: "500",
  },
  totalCardAmount: {
    fontSize: FontSizes.large,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 14,
  },
  badgeContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: FontSizes.xsmall,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  transactionCard: {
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
  transIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  transInfo: {
    flex: 1,
  },
  transTitle: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: "#1A332B",
    marginBottom: 3,
  },
  transDate: {
    fontSize: FontSizes.xsmall,
    color: "#9EB3A8",
  },
  amountBlue: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: "#7392f8ff",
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
