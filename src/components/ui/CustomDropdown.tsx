import { FieldsColors, FontSizes } from "@/constants/theme";
import { Budget, isBudget } from "@/models/budget";
import { isOperation, Operation } from "@/models/operation";
import { Source } from "@/models/source";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface DropdownMenu {
  menu: string;
  id?: string;
  submenu?: {
    menu: string;
    id: string;
  }[];
}

interface subMenu {
  menu?: string;
  id?: string;
}

interface CustomDropdownProps<
  T = string | Budget | Operation | Source | undefined,
> {
  options?: DropdownMenu[];
  model?: Budget | Operation;
  isOpen: boolean;
  setIsOpen: () => void;
  typeField?: "Compte" | "Budget" | "TransfertFrom" | "TransfertTo" | "Source";
  isOpenSubMenu?: boolean;
  setIsOpenSubMenu?: (val: boolean) => void;
  selectedValue?: string;
  onSelect: (value: T) => void;
}

export default function CustomDropdown<
  T = string | Budget | Operation | Source | undefined,
>({
  options,
  model,
  isOpen,
  setIsOpen,
  isOpenSubMenu = false,
  typeField,
  setIsOpenSubMenu = () => {},
  selectedValue,
  onSelect,
}: CustomDropdownProps<T>) {
  const initSubmenuOption = [
    {
      menu: "",
      id: "",
    },
  ];
  const [subMenuOptions, setSubMenuOptions] =
    useState<DropdownMenu[]>(initSubmenuOption);

  const setSubMenuOpen = () => {
    setIsOpenSubMenu(false);
    setIsOpen();
  };

  const handleSelect = (item: string, id?: string) => {
    console.log(model);

    if (model) {
      if (isBudget(model)) {
        onSelect({
          ...model,
          unit: item,
          number: item == "Mois" ? "30" : "0",
        } as unknown as T);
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

        if (typeField == "TransfertFrom") {
          onSelect({
            ...model,
            from_transfert_label: item,
            from_transfert: id,
          } as unknown as T);
        }

        if (typeField == "TransfertTo") {
          console.log("transfertTo");

          onSelect({
            ...model,
            to_transfert_label: item,
            to_transfert: id,
          } as unknown as T);
        }

        if (typeField == "Source") {
          onSelect({
            ...model,
            id_source: id,
            label_source: item,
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
        <>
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
                        (model?.label_compte ||
                          model?.label_budget ||
                          model?.label_source) === item.menu)
                    : selectedValue === item.menu;

                  if (item.submenu == undefined) {
                    return (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.dropdownItem,
                          isSelected && styles.selectedDropdownItem,
                        ]}
                        onPress={() => {
                          handleSelect(item.menu, item.id);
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
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color="#0A5C36"
                          />
                        )}
                      </TouchableOpacity>
                    );
                  } else {
                    return (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.dropdownItem,
                          isSelected && styles.selectedDropdownItem,
                        ]}
                        onPress={() => {
                          setIsOpenSubMenu(true);
                          setSubMenuOptions(item.submenu!);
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
                        <Ionicons
                          name="chevron-forward-outline"
                          size={FontSizes.small}
                          color={FieldsColors.text}
                        />
                      </TouchableOpacity>
                    );
                  }
                })}
            </ScrollView>
          </View>

          <View>
            <CustomDropdown
              options={subMenuOptions}
              isOpen={isOpenSubMenu}
              setIsOpen={setSubMenuOpen}
              typeField={typeField}
              model={model}
              selectedValue={selectedValue}
              onSelect={onSelect}
            />
          </View>
        </>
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
