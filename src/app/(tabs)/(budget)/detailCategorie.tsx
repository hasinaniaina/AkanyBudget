import { FieldsColors, FontSizes, PaddingBottom } from "@/constants/theme";
import { Budget } from "@/models/budget";
import { parseBoolean } from "@/utils";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface BudgetDetailScreenProps {
  categoryName?: string;
  isActive?: boolean;
  monthlyLimit?: number;
  spentAmount?: number;
  remainingAmount?: number;
  percentageUsed?: number;
  currentPeriod?: string;
  onModifyPress?: () => void;
}

const formatAriary = (value: number): string => {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " Ar";
};

export default function BudgetDetail() {
  const { budgetParam } = useLocalSearchParams();
  const budget: Budget = JSON.parse(budgetParam as string);

  const budgetExact = Number(budget.monthly_amount);
  const budgetAutomatic = Number(budget.unit_amount) * Number(budget.number);
  const percentageUsed =
    budget.limit_type == "exact"
      ? (0 * 100) / budgetExact == 0
        ? 1
        : budgetExact
      : (0 * 100) / budgetAutomatic == 0
        ? 1
        : budgetAutomatic;
  const spentAmount = 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* 1. EN-TÊTE */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Détails de la catégorie</Text>
      </View>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
      >
        {/* SECTION EN-TÊTE */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            {/* Cercle d'icône Alimentation (vert très clair) */}
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: budget.icon_background_color },
              ]}
            >
              <Ionicons
                name={budget.icon as keyof typeof Ionicons.glyphMap}
                size={24}
                color="#FFF"
              />
            </View>
            <View style={styles.categoryTitleGroup}>
              <Text style={styles.categoryTitle}>{budget.label}</Text>
              {parseBoolean(budget.status) ? (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeText}>Activé</Text>
                </View>
              ) : (
                <View style={styles.desactiveBadge}>
                  <Text style={styles.desactiveText}>Désactivé </Text>
                </View>
              )}
            </View>
          </View>

          {/* Bouton Modifier */}
          <TouchableOpacity
            style={styles.modifyButton}
            activeOpacity={0.7}
            onPress={() => {
              router.push({
                pathname: "/(tabs)/(budget)/nouvelleCategorie",
                params: {
                  budgetParam: JSON.stringify(budget),
                },
              });
            }}
          >
            <Feather
              name="edit-2"
              size={14}
              color="#1E252B"
              style={styles.modifyIcon}
            />
            <Text style={styles.modifyText}>Modifier</Text>
          </TouchableOpacity>
        </View>

        {/* SECTION STATISTIQUES (3 COLONNES) */}
        <View style={styles.statsCard}>
          {/* Limite mensuelle */}
          <View style={styles.statColumn}>
            <View style={styles.indicatorIconBg}>
              <MaterialCommunityIcons name="target" size={16} color="#157347" />
            </View>
            <Text style={styles.statLabel}>Limite mensuelle</Text>
            <Text style={[styles.statValue, styles.darkText]}>
              {budget.limit_type == "exact"
                ? formatAriary(Number(budgetExact))
                : formatAriary(Number(budgetAutomatic))}
            </Text>
          </View>

          {/* Séparateur */}
          <View style={styles.divider} />

          {/* Déjà dépensé */}
          <View style={styles.statColumn}>
            <View style={styles.indicatorIconBg}>
              <MaterialCommunityIcons
                name="calendar-blank"
                size={14}
                color="#157347"
              />
            </View>
            <Text style={styles.statLabel}>Déjà dépensé</Text>
            <Text style={[styles.statValue, styles.darkText]}>
              {formatAriary(spentAmount)}
            </Text>
          </View>

          {/* Séparateur */}
          <View style={styles.divider} />

          {/* Reste disponible */}
          <View style={styles.statColumn}>
            <View style={styles.indicatorIconBg}>
              <MaterialCommunityIcons
                name="checkbox-marked-circle-outline"
                size={15}
                color="#157347"
              />
            </View>
            <Text style={styles.statLabel}>Reste disponible</Text>
            <Text style={[styles.statValue, styles.greenText]}>
              {formatAriary(0)}
            </Text>
          </View>
        </View>

        {/* BARRE DE PROGRESSION & POURCENTAGE */}
        <View style={styles.progressSection}>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.max(1, percentageUsed)}%`,
                  backgroundColor: percentageUsed === 0 ? "#E8F4EC" : "#157347",
                },
              ]}
            />
          </View>
          <Text style={styles.percentageLabel}>{percentageUsed} % utilisé</Text>
        </View>

        {/* BANDEAU INFORMATION */}
        <View style={styles.infoBanner}>
          <View style={styles.infoIconBg}>
            <Ionicons name="information-circle" size={24} color="#FFFFFF" />
          </View>
          <Text style={styles.infoText}>
            Cette limite s'applique pour le mois de
            <Text style={styles.boldText}>{budget.period}</Text>.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffffff",
    paddingBottom: PaddingBottom,
    paddingHorizontal: 18,
  },
  container: {
    backgroundColor: "#FFFFFF",
  },
  contentContainer: {
    paddingTop: 24,
    paddingBottom: 40,
  },
  /* Header */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: FontSizes.xlarge,
    fontWeight: "bold",
    color: FieldsColors.green,
  },
  addButton: {
    width: 20,
    height: 20,
    borderRadius: 17,
    backgroundColor: "#0A5C36", // Vert principal AkanyBudget
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0A5C36",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  addText: {
    marginLeft: 10,
    color: FieldsColors.green,
    fontWeight: "500",
  },

  /* EN-TÊTE */
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  categoryTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#0C1C2C", // Marine très sombre
  },
  activeBadge: {
    backgroundColor: "#EAF5EE",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#C6E4D1",
  },
  desactiveBadge: {
    backgroundColor: "#f5f4f4ff",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#a5a5a5ff",
  },
  activeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#157347",
  },
  desactiveText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8b8b8bff",
  },
  modifyButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#ECEFF1",
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  modifyIcon: {
    marginRight: 5,
  },
  modifyText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#1E252B",
  },

  /* CARTE DES STATISTIQUES */
  statsCard: {
    flexDirection: "row",
    backgroundColor: "#F7FCF9", // Blanc teinté de vert très léger
    borderRadius: 16,
    paddingVertical: 20,
    borderWidth: 1,
    borderColor: "#EEF6F1",
    marginBottom: 24,
  },
  statColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  indicatorIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#EAF5EE",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 10,
    color: "#5A6B7C",
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 6,
  },
  statValue: {
    fontSize: 13.5,
    fontWeight: "700",
    textAlign: "center",
  },
  darkText: {
    color: "#0D1B2A",
  },
  greenText: {
    color: "#157347",
  },
  divider: {
    width: 1,
    height: "70%",
    backgroundColor: "#E1EBE4",
    alignSelf: "center",
  },

  /* SECTION BARRE DE PROGRESSION */
  progressSection: {
    alignItems: "center",
    marginBottom: 28,
  },
  progressBarTrack: {
    width: "100%",
    height: 7,
    backgroundColor: "#F1F3F5",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 12,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  percentageLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#2B3E50",
  },

  /* BANDEAU D'INFORMATION EN BAS */
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F7F3", // Couleur de fond verte d'eau claire
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E1EFE7",
  },
  infoIconBg: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#157347",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: "#2B3E50",
    fontWeight: "500",
  },
  boldText: {
    fontWeight: "700",
  },
});
