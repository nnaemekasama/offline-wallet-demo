import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { usePurchaseFlow } from "../hooks/usePurchaseFlow";
import type { RootStackScreenProps } from "../navigation/types";
import { formatCurrency } from "../utils/format";

type Props = RootStackScreenProps<"Purchase">;

function parseAmount(raw: string): number | null {
  const n = parseFloat(raw.replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}

export function PurchaseScreen({ navigation }: Props) {
  const { balance, loading, submitPurchase } = usePurchaseFlow();
  const [amountText, setAmountText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    const amount = parseAmount(amountText.trim());
    if (amount == null) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    const result = await submitPurchase(amount);
    if (!result.ok) {
      if (result.error === "insufficient_funds") {
        setError("Insufficient balance for this purchase.");
      } else {
        setError("Invalid amount.");
      }
      return;
    }

    navigation.replace("QRDisplay", { payload: result.payload });
  };

  return (
    <ScreenContainer>
      <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <Text className="text-xs font-medium uppercase text-slate-500">Available balance</Text>
        <Text className="mt-1 text-2xl font-bold text-slate-900">{formatCurrency(balance)}</Text>
      </View>

      <Text className="mb-2 text-base text-slate-600">
        Enter purchase amount. A token will be issued and shown as a QR code for verification.
      </Text>

      <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <Text className="text-xs font-medium uppercase text-slate-500">Amount (USD)</Text>
        <TextInput
          className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-lg text-slate-900"
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor="#94a3b8"
          value={amountText}
          onChangeText={setAmountText}
          editable={!loading}
        />
      </View>

      {error ? <Text className="mb-3 text-sm text-red-600">{error}</Text> : null}

      <PrimaryButton label="Complete purchase" onPress={() => void onSubmit()} loading={loading} />
    </ScreenContainer>
  );
}
