import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { PrimaryButton } from "../components/PrimaryButton";
import { ScreenContainer } from "../components/ScreenContainer";
import type { RootStackScreenProps } from "../navigation/types";
import type { QRPayload } from "../types";
import { markTokenUsed, validatePayload } from "../services/tokenService";
import { tryParseJson } from "../utils/json";
import { formatCurrency, formatDateTime } from "../utils/format";

type Props = RootStackScreenProps<"Scanner">;

type ResultState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "valid"; payload: QRPayload }
  | { status: "invalid"; reason: string };

export function ScannerScreen({}: Props) {
  const [raw, setRaw] = useState("");
  const [result, setResult] = useState<ResultState>({ status: "idle" });
  const [invalidateLoading, setInvalidateLoading] = useState(false);

  const onPasteFromClipboard = async () => {
    const text = await Clipboard.getStringAsync();
    setRaw(text);
  };

  const onValidate = async () => {
    setResult({ status: "loading" });
    const parsed = tryParseJson<QRPayload>(raw.trim());
    if (!parsed.ok) {
      setResult({ status: "invalid", reason: `Invalid JSON: ${parsed.error}` });
      return;
    }

    const p = parsed.value;
    const res = await validatePayload(p);
    if (res.valid) {
      setResult({ status: "valid", payload: p });
    } else {
      setResult({ status: "invalid", reason: res.reason });
    }
  };

  const onInvalidate = async () => {
    if (result.status !== "valid") return;
    setInvalidateLoading(true);
    try {
      await markTokenUsed(result.payload.token);
      setResult({ status: "invalid", reason: "Token marked as used (one-time redemption)." });
    } finally {
      setInvalidateLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <Text className="mb-2 text-base text-slate-600">
        Paste the QR JSON or load from clipboard. This simulates a field terminal checking the payment
        proof.
      </Text>

      <TextInput
        className="mb-3 min-h-[120px] rounded-2xl border border-slate-200 bg-white p-4 font-mono text-sm text-slate-900"
        multiline
        placeholder='{"id":"...","amount":1,"timestamp":"...","token":"..."}'
        placeholderTextColor="#94a3b8"
        value={raw}
        onChangeText={setRaw}
        textAlignVertical="top"
      />

      <View className="mb-4 flex-row">
        <View className="mr-2 flex-1">
          <PrimaryButton label="Load from clipboard" onPress={() => void onPasteFromClipboard()} variant="secondary" />
        </View>
        <View className="flex-1">
          <PrimaryButton label="Validate" onPress={() => void onValidate()} loading={result.status === "loading"} />
        </View>
      </View>

      {result.status === "valid" ? (
        <View className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <Text className="text-center text-xl font-bold text-emerald-800">VALID</Text>
          <Text className="mt-2 text-center text-slate-700">
            {formatCurrency(result.payload.amount)} · {formatDateTime(result.payload.timestamp)}
          </Text>
          <View className="mt-4">
            <PrimaryButton
              label="Invalidate token (one-time use)"
              onPress={() => void onInvalidate()}
              loading={invalidateLoading}
              variant="danger"
            />
          </View>
        </View>
      ) : null}

      {result.status === "invalid" ? (
        <View className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4">
          <Text className="text-center text-xl font-bold text-red-800">INVALID</Text>
          <Text className="mt-2 text-center text-sm text-red-900">{result.reason}</Text>
        </View>
      ) : null}

      {result.status === "idle" ? (
        <Text className="text-center text-sm text-slate-400">Validation result appears here.</Text>
      ) : null}
    </ScreenContainer>
  );
}
