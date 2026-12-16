import { FontSizes } from "@/constants/theme";
import { useStore } from "@/hooks/useStore";
import { Compte } from "@/models/compte";
import { Operation } from "@/models/operation";
import { getAllComptes, updateCompte } from "@/services/compte";
import { insertOperation } from "@/services/operation";
import { getIdCurrentUser } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import Depense from "./add/depense";
import Revenu from "./add/revenu";
import Transfert from "./add/transfert";

type OperationType = "spent" | "transfert" | "income";
type FilterOperationType = OperationType | "all";

interface CustomBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  operationType: FilterOperationType;
}

export default function CustomBottomSheet({
  visible,
  onClose,
  operationType,
}: CustomBottomSheetProps) {
  if (!visible) return null;

  const { backType } = useLocalSearchParams();

  const refreshOperations = useStore((s) => s.refreshOperations);

  function resolveTypeOperation(type: FilterOperationType): OperationType {
    switch (type) {
      case "income":
        return "income";
      case "transfert":
        return "transfert";
      default:
        return "spent";
    }
  }

  const typeOp = resolveTypeOperation(operationType);
  const [type, setType] = useState<FilterOperationType>(typeOp);

  const initOperation: Operation = {
    id: "",
    id_user: getIdCurrentUser() as string,
    id_compte: "",
    id_source: "",
    label_source: "",
    label_compte: "",
    id_budget: "",
    label_budget: "",
    type_operation: type,
    date: new Date().toLocaleDateString(),
    description: "",
    from_transfert: "",
    to_transfert: "",
    from_transfert_label: "",
    to_transfert_label: "",
    amount: "",
  };

  const [operation, setOperation] = useState<Operation>(initOperation);

  // 1. État pour stocker la hauteur dynamique du clavier
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    // Écoute de l'ouverture et de la fermeture du clavier
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const subShow = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });

    const subHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  // useEffect(() => {
  //   const opType = backType ? (backType as FilterOperationType) : operationType;
  //   setType(opType);
  // }, [operationType]);

  const handleSave = () => {
    let insertedOperation = false;
    let allComptes = getAllComptes();
    let updatedCompte = false;

    let initCompte: Compte = {
      id: "",
      id_user: "",
      name: "",
      amount: "",
    };

    let typeSpentIncomeFieldEmpty = false;

    if (type == "spent" || type == "income") {
      if (operation.id_compte == "" || operation.amount == "") {
        typeSpentIncomeFieldEmpty = true;
      }

      if (type == "spent" && operation.id_budget == "") {
        typeSpentIncomeFieldEmpty = true;
      }

      if (type == "income" && operation.id_source == "") {
        typeSpentIncomeFieldEmpty = true;
      }
    }

    if (type == "transfert") {
      if (
        operation.from_transfert == "" ||
        operation.to_transfert == "" ||
        operation.amount == ""
      ) {
        typeSpentIncomeFieldEmpty = true;
      }
    }

    if (typeSpentIncomeFieldEmpty) {
      Toast.show({
        type: "error",
        text1: "Insertion Invalide",
        text2: "Tout les champs doivent être rempli.",
      });
    } else {
      if (type == "spent" || type == "income") {
        let amount = 0;

        allComptes.map((compte) => {
          if (operation.id_compte == compte.id) {
            if (type == "spent") {
              amount = Number(compte.amount) - Number(operation.amount);
            } else {
              amount = Number(compte.amount) + Number(operation.amount);
            }

            initCompte = {
              ...initCompte,
              id: compte.id,
              id_user: compte.id_user,
              name: compte.name,
              amount: String(amount),
            };

            updatedCompte = updateCompte(initCompte);
          }
        });
      }

      if (type == "transfert") {
        let amount_from = 0;
        let amount_to = 0;

        allComptes.map((compte) => {
          if (operation.from_transfert == compte.id) {
            amount_from = Number(compte.amount) - Number(operation.amount);

            initCompte = {
              ...initCompte,
              id: compte.id,
              id_user: compte.id_user,
              name: compte.name,
              amount: String(amount_from),
            };

            updatedCompte = updateCompte(initCompte);
          }

          if (operation.to_transfert == compte.id) {
            amount_to = Number(compte.amount) + Number(operation.amount);
            initCompte = {
              ...initCompte,
              id: compte.id,
              id_user: compte.id_user,
              name: compte.name,
              amount: String(amount_to),
            };

            updatedCompte = updateCompte(initCompte);
          }
        });
      }
    }

    if (updatedCompte) {
      const inserted = insertOperation(operation);
      insertedOperation = inserted ? true : false;

      if (insertedOperation) {
        Toast.show({
          type: "success",
          text1: "Insertion réussi",
          text2: "L'insertion de l'opération à réussi.",
        });
        setOperation({ ...initOperation, type_operation: type });

        setTimeout(() => {
          refreshOperations();
        }, 500);
      }
    }
  };

  return (
    <>
      {/* Arrière-plan sombre cliquable */}
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} />
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        {/* On applique un padding bottom dynamique équivalent à la hauteur du clavier */}
        <View
          style={[styles.absoluteOverlay, { paddingBottom: keyboardHeight }]}
        >
          <View style={styles.sheetContainer}>
            <TouchableWithoutFeedback>
              <View style={styles.sheetContent}>
                {/* Petite barre grise supérieure de glissement */}
                <View style={styles.dragHandle} />

                {/* En-tête : Titre et Bouton de fermeture */}
                <View style={styles.header}>
                  <Text style={styles.title}>Nouvelle Opération</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => {
                      onClose();
                    }}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="close" size={18} color="#557065" />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  bounces={false}
                  contentContainerStyle={{ paddingBottom: 20 }}
                >
                  {/* 1. TYPE D'OPÉRATION */}
                  <Text style={styles.label}>TYPE D'OPÉRATION</Text>
                  <View style={styles.typeContainer}>
                    {(["spent", "income", "transfert"] as const).map((item) => {
                      const isActive = type === item;

                      return (
                        <TouchableOpacity
                          key={item}
                          style={[
                            styles.typeButton,
                            isActive && styles.activeTypeButton,
                          ]}
                          onPress={() => {
                            setOperation({
                              ...initOperation,
                              type_operation: item,
                            });
                            setType(item);
                          }}
                          activeOpacity={0.8}
                          disabled={isActive ? false : true}
                        >
                          <Text
                            style={[
                              styles.typeText,
                              isActive && styles.activeTypeText,
                            ]}
                          >
                            {item == "spent" && "Dépenses"}
                            {item == "income" && "Revenues"}
                            {item == "transfert" && "Transfert"}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {type == "spent" && (
                    <Depense
                      operation={operation}
                      setOperation={setOperation}
                      onClose={onClose}
                    />
                  )}
                  {type == "income" && (
                    <Revenu
                      operation={operation}
                      setOperation={setOperation}
                      onClose={onClose}
                    />
                  )}
                  {type == "transfert" && (
                    <Transfert
                      operation={operation}
                      setOperation={setOperation}
                    />
                  )}

                  {/* BOUTON DE VALIDATION */}
                  <TouchableOpacity
                    style={styles.submitButton}
                    onPress={handleSave}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.submitButtonText}>
                      Enregistrer l'opération
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </>
  );
}

const { height, width } = Dimensions.get("window");

const styles = StyleSheet.create({
  absoluteOverlay: {
    position: "absolute",
    top: 0,
    width: width,
    height: height + 30,
    justifyContent: "flex-end",
    backgroundColor: "transparent",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(26, 35, 48, 0.75)",
  },
  sheetContainer: {
    width: "100%",
    maxHeight: "100%",
  },
  sheetContent: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#DDE5E1",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: FontSizes.large,
    fontWeight: "bold",
    color: "#1A332B",
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F0F5F2",
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontSize: FontSizes.small,
    fontWeight: "700",
    color: "#719082",
    marginBottom: 6,
    marginTop: 10,
    letterSpacing: 0.5,
  },
  typeContainer: {
    flexDirection: "row",
    backgroundColor: "#F3F9F6",
    borderRadius: 24,
    padding: 4,
    marginBottom: 4,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 20,
  },
  activeTypeButton: {
    backgroundColor: "#0A5C36",
  },
  typeText: {
    fontSize: FontSizes.small,
    fontWeight: "600",
    color: "#557065",
  },
  activeTypeText: {
    color: "#FFFFFF",
  },
  inputContainer: {
    flexDirection: "row",
    backgroundColor: "#F8FBFA",
    borderWidth: 1,
    borderColor: "#E2ECE7",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    alignItems: "center",
  },
  amountInput: {
    flex: 1,
    fontSize: FontSizes.small,
    fontWeight: "600",
    color: "#1A332B",
    height: "100%",
    paddingVertical: 0,
  },
  currencySymbol: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: "#719082",
  },
  selectInput: {
    flexDirection: "row",
    backgroundColor: "#F8FBFA",
    borderWidth: 1,
    borderColor: "#E2ECE7",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 48,
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: {
    fontSize: FontSizes.small,
    fontWeight: "600",
    color: "#1A332B",
  },
  row: {
    flexDirection: "row",
  },
  flex1: {
    flex: 1,
  },
  textInput: {
    flex: 1,
    fontSize: FontSizes.small,
    color: "#1A332B",
    height: "100%",
    paddingVertical: 0,
  },
  submitButton: {
    backgroundColor: "#0A5C36",
    borderRadius: 16,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    shadowColor: "#0A5C36",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  submitButtonText: {
    fontSize: FontSizes.small,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});
