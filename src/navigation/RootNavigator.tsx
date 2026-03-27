import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HomeScreen } from "../screens/HomeScreen";
import { PurchaseScreen } from "../screens/PurchaseScreen";
import { QRDisplayScreen } from "../screens/QRDisplayScreen";
import { ScannerScreen } from "../screens/ScannerScreen";
import type { RootStackParamList } from "./types";

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#f8fafc",
    card: "#ffffff",
    primary: "#0f172a",
    text: "#0f172a",
    border: "#e2e8f0",
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: "#f8fafc" },
          contentStyle: { backgroundColor: "#f8fafc" },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Wallet" }} />
        <Stack.Screen name="Purchase" component={PurchaseScreen} options={{ title: "Purchase" }} />
        <Stack.Screen name="QRDisplay" component={QRDisplayScreen} options={{ title: "Payment QR" }} />
        <Stack.Screen
          name="Scanner"
          component={ScannerScreen}
          options={{ title: "Field device (sim)" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
