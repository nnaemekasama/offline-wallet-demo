import * as Clipboard from "expo-clipboard";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import type { RootStackScreenProps } from "../navigation/types";
import type { QRPayload } from "../types";
import { loadLastQrPayload } from "../services/qrPayloadService";
import { formatCurrency, formatDateTime } from "../utils/format";

type Props = RootStackScreenProps<"QRDisplay">;

export function QRDisplayScreen({ route }: Props) {
  const [payload, setPayload] = useState<QRPayload | null>(route.params?.payload ?? null);
  const [loading, setLoading] = useState(!route.params?.payload);

  useEffect(() => {
    if (route.params?.payload) {
      setPayload(route.params.payload);
      setLoading(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      const stored = await loadLastQrPayload();
      if (!cancelled) {
        setPayload(stored);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [route.params?.payload]);

  const qrValue = useMemo(() => (payload ? JSON.stringify(payload) : ""), [payload]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [payload?.id]);

  const copyQrJson = async () => {
    if (!qrValue) return;
    await Clipboard.setStringAsync(qrValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <ScreenContainer scroll={false}>
        <View className="flex-1 items-center justify-center py-16">
          <ActivityIndicator size="large" />
          <Text className="mt-4 text-slate-600">Loading QR data…</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!payload) {
    return (
      <ScreenContainer>
        <Text className="text-center text-slate-600">No QR data. Complete a purchase first.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View className="items-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <QRCode value={qrValue} size={220} />
        <Text className="mt-4 text-center text-xs text-slate-500">
          Payload is stored on-device for offline access.
        </Text>
        <View className="mt-4 w-full">
          <PrimaryButton
            label="Copy QR JSON to clipboard"
            onPress={() => void copyQrJson()}
            variant="secondary"
          />
          {copied ? (
            <Text className="mt-2 text-center text-sm font-medium text-emerald-600">Copied — paste in Scanner</Text>
          ) : null}
        </View>
      </View>

      <View className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <Text className="text-sm font-semibold text-slate-800">Transaction</Text>
        <Text className="mt-2 text-slate-700">Amount: {formatCurrency(payload.amount)}</Text>
        <Text className="mt-1 text-slate-700">Time: {formatDateTime(payload.timestamp)}</Text>
        <Text className="mt-1 font-mono text-xs text-slate-600" selectable>
          Token: {payload.token}
        </Text>
      </View>
    </ScreenContainer>
  );
}
