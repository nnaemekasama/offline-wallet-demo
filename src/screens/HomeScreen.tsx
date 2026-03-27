import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { TransactionCard } from "../components/TransactionCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import { SyncStatusBar } from "../components/SyncStatusBar";
import { useNetworkSync } from "../hooks/useNetworkSync";
import { useTransactions } from "../hooks/useTransactions";
import { useWalletBalance } from "../hooks/useWallet";
import type { RootStackScreenProps } from "../navigation/types";
import { formatCurrency } from "../utils/format";

type Props = RootStackScreenProps<"Home">;

export function HomeScreen({ navigation }: Props) {
  const { transactions, loading, error, refresh } = useTransactions();
  const balance = useWalletBalance(transactions);
  const { display, simulateOffline, setSimulateOffline } = useNetworkSync();

  const onRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  const listHeader = (
    <View className="pb-2">
      <SyncStatusBar
        display={display}
        simulateOffline={simulateOffline}
        onToggleSimulateOffline={setSimulateOffline}
      />

      <View className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <Text className="text-sm font-medium text-slate-500">Current balance</Text>
        <Text className="mt-1 text-3xl font-bold text-slate-900">{formatCurrency(balance)}</Text>
      </View>

      <PrimaryButton label="Make purchase" onPress={() => navigation.navigate("Purchase")} />
      <View className="h-3" />
      <PrimaryButton
        label="View last payment QR"
        onPress={() => navigation.navigate("QRDisplay", {})}
        variant="secondary"
      />
      <View className="h-3" />
      <PrimaryButton
        label="Open scanner (field device)"
        onPress={() => navigation.navigate("Scanner")}
        variant="secondary"
      />

      <Text className="mb-2 mt-6 text-base font-semibold text-slate-800">Transactions</Text>
      {error ? (
        <Text className="mb-2 text-sm text-red-600">{error}</Text>
      ) : null}
    </View>
  );

  return (
    <ScreenContainer scroll={false}>
      {loading && transactions.length === 0 ? (
        <View className="items-center py-8">
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          className="flex-1"
          data={transactions}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            <Text className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-slate-500">
              No transactions yet. Complete a purchase to see history here.
            </Text>
          }
          renderItem={({ item }) => <TransactionCard transaction={item} />}
          refreshing={loading}
          onRefresh={onRefresh}
        />
      )}
    </ScreenContainer>
  );
}
