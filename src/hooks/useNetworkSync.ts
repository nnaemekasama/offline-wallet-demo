import NetInfo, { type NetInfoState } from "@react-native-community/netinfo";
import { useCallback, useEffect, useState } from "react";
import { getBoolean, setBoolean, STORAGE_KEYS } from "../services/storage";

export type SyncDisplay = "online" | "offline";

/**
 * Combines real NetInfo with optional "simulate offline" flag stored locally.
 */
export function useNetworkSync() {
  const [netState, setNetState] = useState<NetInfoState | null>(null);
  const [simulateOffline, setSimulateOfflineState] = useState(false);

  useEffect(() => {
    void (async () => {
      const sim = await getBoolean(STORAGE_KEYS.simulateOffline);
      setSimulateOfflineState(sim === true);
    })();
  }, []);

  useEffect(() => {
    const sub = NetInfo.addEventListener(setNetState);
    void NetInfo.fetch().then(setNetState);
    return () => sub();
  }, []);

  const setSimulateOffline = useCallback(async (value: boolean) => {
    setSimulateOfflineState(value);
    await setBoolean(STORAGE_KEYS.simulateOffline, value);
  }, []);

  const connected = netState?.isConnected === true && netState?.isInternetReachable !== false;
  const display: SyncDisplay =
    simulateOffline || !connected ? "offline" : "online";

  return {
    display,
    simulateOffline,
    setSimulateOffline,
    /** Raw connectivity when not simulating */
    connected,
  };
}
