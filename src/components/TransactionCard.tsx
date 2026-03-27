import { Text, View } from "react-native";
import type { Transaction } from "../types";
import { formatCurrency, formatDateTime } from "../utils/format";

type Props = {
  transaction: Transaction;
};

export function TransactionCard({ transaction }: Props) {
  return (
    <View className="mb-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-semibold text-slate-900">
          {formatCurrency(transaction.amount)}
        </Text>
        <Text className="text-xs text-slate-500">{formatDateTime(transaction.timestamp)}</Text>
      </View>
      <Text className="mt-2 font-mono text-xs text-slate-600" numberOfLines={1}>
        Token: {transaction.token}
      </Text>
      <Text className="mt-1 text-xs text-slate-400">ID: {transaction.id}</Text>
    </View>
  );
}
