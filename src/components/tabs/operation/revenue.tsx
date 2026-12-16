import MonthYearPicker from "@/components/ui/monthYearPicker";
import { DEFAULT_MONTHS_FR } from "@/constants/month";
import { FieldsColors, FontSizes } from "@/constants/theme";
import { Operation } from "@/models/operation";
import { Source } from "@/models/source";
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

export default function Revenue({
  operations,
  sources,
}: {
  operations: Operation[];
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

  const { items, totalIncome } = useMemo(() => {
    const list: OperationJoinOtherTableInterface[] = [];
    let spent = 0;
    let income = 0;
    let transfert = 0;

    for (const operation of operations) {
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
    });

    return {
      items: filtered,
      totalIncome: income,
    };
  }, [operations, sources, searchQuery, periodConcerne]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={18}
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
          {items.length} opérations
        </Text>
        <MonthYearPicker
          periodConcerne={periodConcerne}
          setPeriodConcerne={setPeriodConcerne}
          isOpen={isDateYearPickerOpen}
          setIsOpen={setIsDateYearPickerOpen}
        />
      </View>

      {/* Carte : Total des Revenus */}
      <View style={styles.totalCard}>
        <Text style={styles.totalCardLabel}>
          Total des Revenus ({periodConcerne})
        </Text>
        <Text style={styles.totalCardAmount}>
          +&nbsp;{formatAmount(Number(totalIncome))}
        </Text>

        <View style={styles.badgeContainer}>
          <Ionicons
            name="checkmark-circle"
            size={14}
            color="#FFFFFF"
            style={styles.badgeIcon}
          />
          <Text style={styles.badgeText}>
            {items.length} Entrées enregistrées
          </Text>
        </View>
      </View>

      {/* --- LISTE DES REVENUS --- */}
      {items.length > 0 ? (
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* 1. Salaire */}
          <View>
            {items.map((item) => (
              <View style={styles.transactionCard} key={item.id}>
                <View
                  style={[styles.transIconBg, { backgroundColor: "#E1F5EC" }]}
                >
                  <Ionicons
                    name={item.icon as keyof typeof Ionicons.glyphMap}
                    size={16}
                    color="#0A5C36"
                  />
                </View>
                <View style={styles.transInfo}>
                  <Text style={styles.transTitle}>{item.title}</Text>
                  <Text style={styles.transDate}>{item.description}</Text>
                </View>
                <Text style={styles.amountGreen}>
                  +&nbsp;{formatAmount(Number(item.amount))}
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
          <Text style={styles.emptyTitle}>Aucun Revenu enregistré</Text>
          <Text style={styles.emptySubtitle}>Ta liste de revenus est vide</Text>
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
  totalCard: {
    backgroundColor: FieldsColors.green, // Vert principal AkanyBudget
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: FieldsColors.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  totalCardLabel: {
    fontSize: FontSizes.small,
    color: "#A3D9C9",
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
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignItems: "center",
  },
  badgeIcon: {
    marginRight: 5,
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
    color: FieldsColors.green,
    marginBottom: 3,
  },
  transDate: {
    fontSize: FontSizes.xsmall,
    color: "#9EB3A8",
  },
  amountGreen: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: FieldsColors.green,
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
