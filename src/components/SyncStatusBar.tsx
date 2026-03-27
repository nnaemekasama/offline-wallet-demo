import { Switch, Text, View } from "react-native";
import type { SyncDisplay } from "../hooks/useNetworkSync";

type Props = {
  display: SyncDisplay;
  simulateOffline: boolean;
  onToggleSimulateOffline: (value: boolean) => void;
};

export function SyncStatusBar({ display, simulateOffline, onToggleSimulateOffline }: Props) {
  const online = display === "online";
  return (
    <View className="mb-4 flex-row items-center justify-between rounded-xl bg-white p-3 shadow-sm">
      <View className="flex-row items-center">
        <View className={`mr-2 h-3 w-3 rounded-full ${online ? "bg-emerald-500" : "bg-amber-500"}`} />
        <Text className="text-sm font-medium text-slate-800">
          Sync: {online ? "Online" : "Offline"}
        </Text>
      </View>
      <View className="flex-row items-center">
        <Text className="mr-2 text-xs text-slate-500">Simulate offline</Text>
        <Switch value={simulateOffline} onValueChange={onToggleSimulateOffline} />
      </View>
    </View>
  );
}
