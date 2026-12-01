import { StyleSheet, View } from "react-native";

interface Backdrop {
  isVisible: boolean;
  children?: React.ReactNode;
}

export default function Backdrop({ isVisible, children }: Backdrop) {
  return (
    <View style={[isVisible ? styles.backdrop : { display: "none" }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});
