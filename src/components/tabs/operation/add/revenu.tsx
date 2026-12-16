import CustomDropdown from "@/components/ui/CustomDropdown";
import DatePickerField from "@/components/ui/datePickerField";
import { FontSizes } from "@/constants/theme";
import { DropdownMenu } from "@/interface/DropdownMenu";
import { Operation } from "@/models/operation";
import { getAllComptes } from "@/services/compte";
import { getAllSources } from "@/services/source";
import { formatDate } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface isOpenInterface {
  source: boolean;
  compte: boolean;
}

export default function Revenu({
  operation,
  setOperation,
  onClose,
}: {
  operation: Operation;
  setOperation: (val: Operation) => void;
  onClose: () => void;
}) {
  const sources = getAllSources();
  const comptes = getAllComptes();

  let sourceOptions: DropdownMenu[] = [];
  let compteOptions: DropdownMenu[] = [];

  let menuFind = false;

  comptes.map((compte) => {
    const compteSplited = compte.name.split("_");
    if (compteSplited[1] == "wallet") {
      compteOptions.push({ menu: "Espèce", id: compte.id });
    }

    if (compteSplited[1] == "checkingAccount") {
      compteOptions.push({ menu: "Banque", id: compte.id });
    }

    if (compteSplited[0] == "mobileMoney" && !menuFind) {
      compteOptions.push({ menu: "Mobile Money", submenu: [] });
      menuFind = true;
    }

    if (menuFind) {
      if (compteSplited[0] == "mobileMoney") {
        const lastIndex = compteOptions.length - 1;

        if (compteSplited[1] == "mvola") {
          compteOptions[lastIndex].submenu?.push({
            menu: "Mvola",
            id: compte.id,
          });
        }

        if (compteSplited[1] == "airtelMoney") {
          compteOptions[lastIndex].submenu?.push({
            menu: "Airtel money",
            id: compte.id,
          });
        }

        if (compteSplited[1] == "orangeMoney") {
          compteOptions[lastIndex].submenu?.push({
            menu: "Orange money",
            id: compte.id,
          });
        }
      }
    }
  });

  sources.map((source) => {
    sourceOptions.push({ menu: source.label, id: source.id });
  });

  const options = {
    source: sourceOptions,
    compte: compteOptions,
  };

  const [isOpen, setIsOpen] = useState<isOpenInterface>({
    source: false,
    compte: false,
  });
  const [isSubMenuOpen, setIsSubMenuOpen] = useState<boolean>(false);

  const placeholder = "Sélectionner...";
  const currentDate = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(currentDate);
  const [modalVisible, setModalVisible] = useState(false);

  return (
    <>
      {/* 2. MONTANT (AR) */}
      <Text style={styles.label}>Montant (Ar)</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.amountInput}
          keyboardType="numeric"
          value={operation.amount}
          onChangeText={(amount) =>
            setOperation({ ...operation, amount: amount })
          }
          placeholder="0"
          placeholderTextColor="#A0AAB2"
          textAlignVertical="center"
        />
        <Text style={styles.currencySymbol}>Ar</Text>
      </View>

      {/* 3. CATÉGORIE */}
      <Text style={styles.label}>Source</Text>
      {/* 1. Le TouchableOpacity déclencheur */}
      <View style={[styles.row, { alignItems: "center" }]}>
        <TouchableOpacity
          style={[styles.selectInput, , { flex: 1, marginRight: 10 }]}
          activeOpacity={0.7}
          onPress={() => {
            setIsOpen({ ...isOpen, source: !isOpen.source });
            if (isOpen.compte) {
              setIsOpen({ ...isOpen, compte: !isOpen.compte });
            }
          }}
        >
          <Text
            style={[
              styles.selectText,
              !operation.label_source && styles.placeholderText,
            ]}
          >
            {operation.label_source || placeholder}
          </Text>
          <Ionicons
            name={isOpen.source ? "chevron-up" : "chevron-down"}
            size={16}
            color="#1A332B"
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            router.push({
              pathname: "/(plusMenu)/(sourceRevenu)/add",
              params: {
                view: "addOperation",
                viewTabType: "income",
              },
            });
            onClose();
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={18} color="#557065" />
        </TouchableOpacity>
      </View>

      <View style={styles.customDropdownContainer}>
        <CustomDropdown
          options={options.source}
          selectedValue={placeholder}
          model={operation}
          typeField="Source"
          isOpen={isOpen.source}
          setIsOpen={() => {
            setIsOpen({ ...isOpen, source: !isOpen.source });
          }}
          onSelect={setOperation}
        />
      </View>

      {/* 4. DATE ET COMPTE */}
      <View style={styles.row}>
        <View style={styles.flex1}>
          <Text style={styles.label}>Date</Text>
          <TouchableOpacity
            style={styles.selectInput}
            activeOpacity={0.7}
            onPress={() => {
              setModalVisible(!modalVisible);
            }}
          >
            <Text style={styles.selectText}>
              {formatDate(new Date(selectedDate))}
            </Text>
            <Ionicons name="calendar-outline" size={16} color="#719082" />
          </TouchableOpacity>
          <DatePickerField
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            modalVisible={modalVisible}
            setModalVisible={setModalVisible}
          />
        </View>

        <View style={{ width: 12 }} />

        <View style={styles.flex1}>
          <Text style={styles.label}>Compte</Text>
          <TouchableOpacity
            style={styles.selectInput}
            activeOpacity={0.7}
            onPress={() => {
              setIsOpen({ ...isOpen, compte: !isOpen.compte });
              if (isOpen.source) {
                setIsOpen({ ...isOpen, source: !isOpen.source });
              }
            }}
          >
            <Text
              style={[
                styles.selectText,
                !operation.label_compte && styles.placeholderText,
              ]}
            >
              {operation.label_compte || placeholder}
            </Text>
            <Ionicons
              name={isOpen.compte ? "chevron-up" : "chevron-down"}
              size={16}
              color="#1A332B"
            />
          </TouchableOpacity>
          <CustomDropdown
            options={options.compte}
            selectedValue={placeholder}
            isOpen={isOpen.compte}
            model={operation}
            isOpenSubMenu={isSubMenuOpen}
            typeField="Compte"
            setIsOpenSubMenu={setIsSubMenuOpen}
            setIsOpen={() => setIsOpen({ ...isOpen, compte: !isOpen.compte })}
            onSelect={setOperation}
          />
        </View>
      </View>

      {/* 5. LIBELLÉ / NOTE */}
      <Text style={styles.label}>Description (optionnel)</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Ex: Course Supermarché, Prime..."
          placeholderTextColor="#A0AAB2"
          value={operation.description}
          onChangeText={(description) =>
            setOperation({ ...operation, description: description })
          }
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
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
  placeholderText: {
    color: "#A0AAB2",
    fontWeight: "500",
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

  addButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F0F5F2",
    justifyContent: "center",
    alignItems: "center",
  },
  customDropdownContainer: {
    width: "90%",
  },
});
