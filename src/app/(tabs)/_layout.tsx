import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";

import AppTabs from "@/components/app-tabs";
import AddOperationModal from "@/components/tabs/operation/add";
import { useStore } from "@/hooks/useStore";

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const { isModalNewOperationOpen, closeNewOperationModal, operationType } =
    useStore();
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AppTabs />
      <AddOperationModal
        visible={isModalNewOperationOpen}
        onClose={closeNewOperationModal}
        operationType={operationType}
      />
    </ThemeProvider>
  );
}
