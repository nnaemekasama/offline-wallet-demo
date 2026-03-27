import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { QRPayload } from "../types";

export type RootStackParamList = {
  Home: undefined;
  Purchase: undefined;
  /** Pass payload when navigating from purchase; screen falls back to persisted QR */
  QRDisplay: { payload?: QRPayload };
  Scanner: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
