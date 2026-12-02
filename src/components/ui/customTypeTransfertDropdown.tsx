import { FieldsColors, FontSizes } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import CustomSubDropdown from "./customSubDropdown";

interface DropdownMenu {
  menu: string;
  submenu?: string[];
}

interface CustomDropdownProps {
  options?: DropdownMenu[];
  isOpen: boolean;
  setIsOpen: () => void;
  isOpenSubMenu?: boolean;
  setIsOpenSubMenu?: (val: boolean) => void;
  selectedValue: string;
  onSelect: (value: string) => void;
}

export default function CustomTypeTransfertDropdown({
  options,
  isOpen,
  setIsOpen,
  isOpenSubMenu = false,
  setIsOpenSubMenu = () => {},
  selectedValue,
  onSelect,
}: CustomDropdownProps) {
  const [subMenuOptions, setSubMenuOptions] = useState<string[]>([]);

  const handleSelect = (item: string) => {
    onSelect(item);
    setIsOpen(); // Ferme le dropdown après la sélection
  };

  const setSubMenuOpen = () => {
    setIsOpenSubMenu(false);
    setIsOpen();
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
                  const isSelected = selectedValue === item.menu;

                  if (item.submenu == undefined) {
                    return (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.dropdownItem,
                          isSelected && styles.selectedDropdownItem,
                        ]}
                        onPress={() => {
                          handleSelect(item.menu);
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

                          console.log(isOpenSubMenu);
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
            <CustomSubDropdown
              options={subMenuOptions}
              isOpen={isOpenSubMenu}
              setIsOpen={setSubMenuOpen}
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
    fontSize: FontSizes.small,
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
    maxHeight: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    overflow: "hidden",
    zIndex: 1000,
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
