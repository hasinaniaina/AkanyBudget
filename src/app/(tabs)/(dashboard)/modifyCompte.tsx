import { FieldsColors, FontSizes, PaddingBottom } from "@/constants/theme";
import { Patrimoine } from "@/models/patrimoine";
import { insertCompte, updateCompte } from "@/services/compte";
import { getAllOperation } from "@/services/operation";
import {
  getAllPatrimoine,
  insertPatrimoine,
  updatePatrimoine,
} from "@/services/patrimoine";
import { generateId, getIdCurrentUser } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

interface InitialBalances {
  cash: {
    wallet: string;
    chestPiggyBank: string;
  };
  bank: {
    checkingAccount: string;
    savings: string;
  };
  mobileMoney: {
    mvola: string;
    orangeMoney: string;
    airtelMoney: string;
  };
}

const parseAmount = (raw: string): number => {
  const cleaned = raw.replace(/\s+/g, "").replace(",", ".");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const formatAr = (value: number): string => {
  return `${Math.round(value).toLocaleString("fr-FR")} Ar`;
};

export default function InitialBalanceScreen() {
  const patrimoinesInputData: Patrimoine[] = getAllPatrimoine();

  const initBalances: InitialBalances = {
    cash: { wallet: "", chestPiggyBank: "" },
    bank: {
      checkingAccount: "",
      savings: "",
    },
    mobileMoney: {
      mvola: "",
      airtelMoney: "",
      orangeMoney: "",
    },
  };

  type BalanceSection = keyof InitialBalances; // "cash" | "bank" | "mobileMoney"
  type BalanceField<S extends BalanceSection> = keyof InitialBalances[S];

  if (patrimoinesInputData.length > 0) {
    patrimoinesInputData.map((patrimoineData) => {
      const namePatrimoineSplited = patrimoineData.name.split("_");
      if (
        namePatrimoineSplited[0] == "cash" &&
        namePatrimoineSplited[1] == "wallet"
      ) {
        initBalances.cash.wallet = patrimoineData.amount;
      }

      if (
        namePatrimoineSplited[0] == "cash" &&
        namePatrimoineSplited[1] == "chestPiggyBank"
      ) {
        initBalances.cash.chestPiggyBank = patrimoineData.amount;
      }

      if (
        namePatrimoineSplited[0] == "bank" &&
        namePatrimoineSplited[1] == "checkingAccount"
      ) {
        initBalances.bank.checkingAccount = patrimoineData.amount;
      }
      if (
        namePatrimoineSplited[0] == "bank" &&
        namePatrimoineSplited[1] == "savings"
      ) {
        initBalances.bank.savings = patrimoineData.amount;
      }
      if (
        namePatrimoineSplited[0] == "mobileMoney" &&
        namePatrimoineSplited[1] == "mvola"
      ) {
        initBalances.mobileMoney.mvola = patrimoineData.amount;
      }
      if (
        namePatrimoineSplited[0] == "mobileMoney" &&
        namePatrimoineSplited[1] == "airtelMoney"
      ) {
        initBalances.mobileMoney.airtelMoney = patrimoineData.amount;
      }
      if (
        namePatrimoineSplited[0] == "mobileMoney" &&
        namePatrimoineSplited[1] == "orangeMoney"
      ) {
        initBalances.mobileMoney.orangeMoney = patrimoineData.amount;
      }
    });
  }

  const [balances, setBalances] = useState<InitialBalances>(initBalances);

  const updateField = <S extends BalanceSection>(
    section: S,
    field: BalanceField<S>,
    value: string,
  ) => {
    setBalances((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const totalInitial = useMemo(() => {
    return (
      parseAmount(balances.cash.wallet && balances.cash.wallet) +
      parseAmount(
        balances.cash.chestPiggyBank && balances.cash.chestPiggyBank,
      ) +
      parseAmount(
        balances.bank.checkingAccount && balances.bank.checkingAccount,
      ) +
      parseAmount(balances.bank.savings && balances.bank.savings) +
      parseAmount(balances.mobileMoney.mvola && balances.mobileMoney.mvola) +
      parseAmount(
        balances.mobileMoney.orangeMoney && balances.mobileMoney.orangeMoney,
      ) +
      parseAmount(
        balances.mobileMoney.airtelMoney && balances.mobileMoney.airtelMoney,
      )
    );
  }, [balances]);

  const saveBalance = (balances: InitialBalances) => {
    const allPatrimoine = getAllPatrimoine() || [];
    let dataForCompte = allPatrimoine || [];
    const operations = getAllOperation() || [];
    const initPatrimoines: Patrimoine[] = [];

    // display index "cash" or "bank" or "mobileMoney"
    const sectionKeys = Object.keys(balances) as BalanceSection[];
    const currentUserId = getIdCurrentUser();

    for (const section of sectionKeys) {
      const fieldKeys = Object.keys(balances[section]) as BalanceField<
        typeof section
      >[];

      for (const field of fieldKeys) {
        // si on a pas encore inscrit de partrimoines
        if (allPatrimoine.length == 0) {
          initPatrimoines.push({
            id: generateId(),
            id_user: currentUserId!,
            name: (section + "_" + field)!,
            amount:
              balances[section][field] == ""
                ? String(0)
                : balances[section][field],
          });
        }

        // si on a déjà inscrit le montant des patrimoines
        if (allPatrimoine.length > 0) {
          const index = allPatrimoine.findIndex(
            (item) => item.name === section + "_" + field,
          );
          allPatrimoine[index].amount = balances[section][field];

          // Calcul des montants du patrimoine si pas d'operation
          if (operations.length == 0) {
            dataForCompte = allPatrimoine;
          }

          // Calcul des montants ajouter ou soustrait à la table compte
          if (operations.length > 0) {
            operations.map((operation) => {
              let amountCalculated = 0;

              if (dataForCompte[index].id == operation.id_compte) {
                if (operation.type_operation == "income") {
                  amountCalculated += Number(operation.amount);

                  dataForCompte[index].amount = String(
                    Number(dataForCompte[index].amount) +
                      Number(amountCalculated),
                  );
                }

                if (operation.type_operation == "spent") {
                  amountCalculated += Number(operation.amount);

                  dataForCompte[index].amount = String(
                    Number(dataForCompte[index].amount) -
                      Number(amountCalculated),
                  );
                }
              }

              if (dataForCompte[index].id == operation.from_transfert) {
                amountCalculated += Number(operation.amount);

                dataForCompte[index].amount = String(
                  Number(dataForCompte[index].amount) -
                    Number(amountCalculated),
                );
              }

              if (dataForCompte[index].id == operation.to_transfert) {
                amountCalculated += Number(operation.amount);

                dataForCompte[index].amount = String(
                  Number(dataForCompte[index].amount) +
                    Number(amountCalculated),
                );
              }
            });
          }
        }
      }
    }

    if (allPatrimoine.length > 0) {
      let compteUpdated = false;

      dataForCompte.map((compte) => {
        compteUpdated = updateCompte(compte);
      });

      if (compteUpdated) {
        allPatrimoine.map((patrimoine) => {
          const patrimoineUpdated = updatePatrimoine(patrimoine);

          if (patrimoineUpdated) {
            Toast.show({
              type: "success",
              text1: "Modification réussi",
              text2: "La modification du compte à été réussi.",
            });

            setTimeout(() => {
              router.push("/(tabs)/(dashboard)/compte");
            }, 500);
          } else {
            Toast.show({
              type: "error",
              text1: "Modification Invalide",
              text2: "Problème de modification du patrimoine.",
            });
          }
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Modification Invalide",
          text2: "Problème de modification du compte.",
        });
      }
    } else {
      initPatrimoines.map((patrimoine) => {
        const insertedCompte = insertCompte(patrimoine);
        const insertedPatrimoine = insertPatrimoine(patrimoine);

        if (insertedCompte && insertedPatrimoine) {
          Toast.show({
            type: "success",
            text1: "Insertion réussi",
            text2: "L'insertion du patrimoine à été réussi.",
          });
          setTimeout(() => {
            router.push("/(tabs)/(dashboard)/compte");
          }, 500);
        } else {
          Toast.show({
            type: "error",
            text1: "Insertion Invalide",
            text2: "Problème d'insertion du patrimoine.",
          });
        }
      });
    }
  };

  const renderAmountInput = <S extends BalanceSection>(
    section: S,
    field: BalanceField<S>,
    placeholder: string,
    theme: "green" | "blue" | "rose",
  ) => {
    const suffixStyle =
      theme === "green"
        ? styles.suffixGreen
        : theme === "blue"
          ? styles.suffixBlue
          : styles.suffixRose;

    const suffixTextStyle =
      theme === "green"
        ? styles.suffixTextGreen
        : theme === "blue"
          ? styles.suffixTextBlue
          : styles.suffixTextRose;

    return (
      <View style={styles.inputRow}>
        <TextInput
          style={styles.textInput}
          value={String(balances[section][field])}
          onChangeText={(text) => {
            updateField(section, field, text);
          }}
          placeholder={placeholder}
          placeholderTextColor="#b8b8b8ff"
          keyboardType="numeric"
        />
        <View style={[styles.currencyBox, suffixStyle]}>
          <Text style={[styles.currencyText, suffixTextStyle]}>Ar</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* En-tête AkanyBudget */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.logoMark}>
                <Ionicons name="trending-up" size={24} color="#0F7A43" />
              </View>
              <View>
                <Text style={styles.brandTitle}>AkanyBudget</Text>
                <Text style={styles.brandSubtitle}>
                  Gérez aujourd&apos;hui, réalisez demain
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.bellButton}
              activeOpacity={0.7}
              onPress={() => {
                console.log();
              }}
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color="#111827"
              />
            </TouchableOpacity>
          </View>

          {/* Carte récapitulative verte */}
          <View style={styles.heroCard}>
            <Text style={styles.heroLabel}>Récapitulatif - Total initial</Text>
            <Text style={styles.heroAmount}>{formatAr(totalInitial)}</Text>
            <Text style={styles.heroHint}>
              Veuillez saisir vos montants de départ
            </Text>
          </View>

          {/* Titre de section principal */}
          <Text style={styles.mainSectionTitle}>
            Saisissez vos soldes de départ
          </Text>

          {/* 1. Espèces */}
          <View style={styles.groupCard}>
            <View style={styles.groupHeader}>
              <View style={[styles.iconBadge, styles.iconBadgeGreen]}>
                <Ionicons name="cash-outline" size={18} color="#15803D" />
              </View>
              <Text style={styles.groupTitle}>
                1. Espèces (Portefeuille &amp; Tirelire)
              </Text>
            </View>
            {renderAmountInput(
              "cash",
              "wallet",
              "Portefeuille (espèces courantes)",
              "green",
            )}
            {renderAmountInput(
              "cash",
              "chestPiggyBank",
              "Coffre / Tirelire (espèces gardées)",
              "green",
            )}
          </View>

          {/* 2. Banque */}
          <View style={styles.groupCard}>
            <View style={styles.groupHeader}>
              <View style={[styles.iconBadge, styles.iconBadgeBlue]}>
                <Ionicons name="business-outline" size={18} color="#1D4ED8" />
              </View>
              <Text style={styles.groupTitle}>
                2. Banque (Compte &amp; Épargne)
              </Text>
            </View>
            {renderAmountInput(
              "bank",
              "checkingAccount",
              "Compte courant",
              "blue",
            )}
            {renderAmountInput("bank", "savings", "Épargne", "blue")}
          </View>

          {/* 3. Mobile Money */}
          <View style={styles.groupCard}>
            <View style={styles.groupHeader}>
              <View style={[styles.iconBadge, styles.iconBadgeRose]}>
                <Ionicons
                  name="phone-portrait-outline"
                  size={18}
                  color="#BE123C"
                />
              </View>
              <Text style={styles.groupTitle}>3. Mobile Money</Text>
            </View>
            {renderAmountInput("mobileMoney", "mvola", "MVola", "rose")}
            {renderAmountInput(
              "mobileMoney",
              "orangeMoney",
              "Orange Money",
              "rose",
            )}
            {renderAmountInput(
              "mobileMoney",
              "airtelMoney",
              "Airtel Money",
              "rose",
            )}
          </View>

          {/* Actions du bas */}
          <TouchableOpacity
            style={styles.primaryButton}
            activeOpacity={0.85}
            onPress={() => {
              saveBalance(balances);
            }}
          >
            <Text style={styles.primaryButtonText}>
              Valider mon patrimoine initial
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            activeOpacity={0.7}
            onPress={() => router.push("/(tabs)/(dashboard)/compte")}
          >
            <Text style={styles.skipButtonText}>Plus tard</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#F6F8F7",
    paddingBottom: PaddingBottom,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 28,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    paddingHorizontal: 2,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoMark: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  brandTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#111827",
    letterSpacing: -0.3,
  },
  brandSubtitle: {
    fontSize: FontSizes.small,
    color: "#4B5563",
    marginTop: 1,
  },
  bellButton: {
    padding: 6,
  },
  heroCard: {
    backgroundColor: "#0F7A43",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#064E2A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
  },
  heroLabel: {
    fontSize: FontSizes.small,
    fontWeight: "600",
    color: "#ECFDF5",
    marginBottom: 4,
  },
  heroAmount: {
    fontSize: FontSizes.large,
    fontWeight: "800",
    color: "#FFFFFF",
    marginVertical: 2,
  },
  heroHint: {
    fontSize: FontSizes.small,
    color: "#D1FAE5",
    marginTop: 4,
  },
  mainSectionTitle: {
    fontSize: FontSizes.small,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
    marginBottom: 14,
  },
  groupCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeGreen: {
    backgroundColor: "#DCFCE7",
  },
  iconBadgeBlue: {
    backgroundColor: "#DBEAFE",
  },
  iconBadgeRose: {
    backgroundColor: "#FFE4E6",
  },
  groupTitle: {
    fontSize: FontSizes.small,
    fontWeight: "700",
    color: "#111827",
    flexShrink: 1,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    height: 44,
    marginBottom: 10,
  },
  textInput: {
    flex: 1,
    height: "100%",
    paddingHorizontal: 12,
    fontSize: FontSizes.small,
    color: FieldsColors.text,
    fontWeight: "500",
  },
  currencyBox: {
    width: 48,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  suffixGreen: {
    backgroundColor: "#DCFCE7",
  },
  suffixBlue: {
    backgroundColor: "#DBEAFE",
  },
  suffixRose: {
    backgroundColor: "#FFE4E6",
  },
  currencyText: {
    fontSize: FontSizes.small,
    fontWeight: "700",
  },
  suffixTextGreen: {
    color: "#15803D",
  },
  suffixTextBlue: {
    color: "#1D4ED8",
  },
  suffixTextRose: {
    color: "#BE123C",
  },
  primaryButton: {
    backgroundColor: "#0F7A43",
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    shadowColor: "#064E2A",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: FontSizes.small,
    fontWeight: "700",
  },
  skipButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    marginTop: 4,
  },
  skipButtonText: {
    color: "#374151",
    fontSize: FontSizes.small,
    fontWeight: "500",
  },
});
