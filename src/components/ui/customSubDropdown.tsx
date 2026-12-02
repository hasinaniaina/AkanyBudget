import { FontSizes } from "@/constants/theme";
import { Budget, isBudget } from "@/models/budget";
import { isOperation, Operation } from "@/models/operation";
import { Ionicons } from "@expo/vector-icons";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface subMenu {
  menu?: string;
  id?: string;
}

interface CustomDropdownProps<T = string | Budget | Operation | undefined> {
  options?: subMenu[];
  isOpen: boolean;
  typeField?: "Compte" | "Budget";
  setIsOpen: () => void;
  model?: Budget | Operation;
  selectedValue: string;
  onSelect: (value: T) => void;
}

export default function CustomSubDropdown<
  T = string | Budget | Operation | undefined,
>({
  options,
  isOpen,
  typeField,
  setIsOpen,
  selectedValue,
  model,
  onSelect,
}: CustomDropdownProps<T>) {
  const handleSelect = (item: string, id?: string) => {
    if (model) {
      if (isBudget(model)) {
        onSelect({ ...model, unit: item } as unknown as T);
      }

      if (isOperation(model)) {
        if (typeField == "Compte") {
          onSelect({
            ...model,
            label_compte: item,
            id_compte: id,
          } as unknown as T);
        }

        if (typeField == "Budget") {
          onSelect({
            ...model,
            label_budget: item,
            id_budget: id,
          } as unknown as T);
        }
      }
    } else {
      onSelect(item as unknown as T);
    }
    setIsOpen(); // Ferme le dropdown après la sélection
  };

  return (
    <View>
      {/* 2. La liste du dropdown qui s'affiche conditionnellement */}
      {isOpen && (
        <View style={styles.dropdownListContainer}>
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}
          >
            {options &&
              options.map((item, index) => {
                const isSelected = model
                  ? (isBudget(model) && model?.unit === item.menu) ||
                    (isOperation(model) &&
                      (model?.label_compte || model?.label_budget) ===
                        item.menu)
                  : selectedValue === item.menu;
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dropdownItem,
                      isSelected && styles.selectedDropdownItem,
                    ]}
                    onPress={() => {
                      handleSelect(item.menu!, item.id!);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        isSelected && styles.selectedDropdownItemText,
                      ]}
                    >
                      {item.menu}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={16} color="#0A5C36" />
                    )}
                  </TouchableOpacity>
                );
              })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
    fontSize: 14,
    fontWeight: "600",
    color: "#1A332B",
  },
  placeholderText: {
    color: "#A0AAB2",
    fontWeight: "500",
  },
  dropdownListContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2ECE7",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: "hidden",
    zIndex: 1000,
    maxHeight: 150,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  selectedDropdownItem: {
    backgroundColor: "#F0F5F2",
  },
  dropdownItemText: {
    fontSize: FontSizes.small,
    color: "#334155",
    fontWeight: "500",
  },
  selectedDropdownItemText: {
    color: "#0A5C36",
    fontWeight: "700",
  },
});
