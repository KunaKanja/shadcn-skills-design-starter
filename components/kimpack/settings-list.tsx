"use client";

import { useMemo, useSyncExternalStore } from "react";

import { KimpackListPage } from "./list-page";
import { getSettingsConfig, settingsSeed } from "./config";
import {
  getSettingsBlobSnapshot,
  getSettingsBlobServer,
  subscribeSettings,
  deleteSettingRow,
} from "./store";

// Settings list — like the generic list page but backed by the settings store,
// so add / edit / delete persist for real (mirrors the real app's ตั้งค่า pages).
export function KimpackSettingsList({ section }: { section: string }) {
  const blob = useSyncExternalStore(subscribeSettings, getSettingsBlobSnapshot, getSettingsBlobServer);
  const config = useMemo(() => getSettingsConfig(section), [section]);
  const rows = blob[section] ?? settingsSeed(section);
  return (
    <KimpackListPage
      config={config}
      liveRows={rows}
      onDelete={(idx) => deleteSettingRow(section, idx)}
    />
  );
}
