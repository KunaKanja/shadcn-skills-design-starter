"use client";

import { useMemo, useSyncExternalStore } from "react";

import { KimpackListPage } from "./list-page";
import { getListConfig, STRUCT_SLOTS, type Row } from "./config";
import {
  getStructBlobSnapshot,
  getStructBlobServer,
  subscribeStruct,
  deleteStructRecord,
} from "./store";

// Structure list (printing / web / tube) backed by the struct store — one slot
// per tab. Saves from the forms show up here, persist across refresh, and
// support edit (by record id) + real delete. Mirrors settings-list.tsx.
export function KimpackStructList({ section }: { section: string }) {
  const blob = useSyncExternalStore(subscribeStruct, getStructBlobSnapshot, getStructBlobServer);
  const config = useMemo(() => getListConfig(section), [section]);
  const slots = STRUCT_SLOTS[section] ?? [section];

  const rowsForTab = (tab: number): Row[] => {
    const slot = slots[tab] ?? slots[0];
    return (blob[slot] ?? []).map((r) => ({ ...r.row, _recId: r.id }));
  };
  const onDelete = (idx: number, tab: number) => {
    const slot = slots[tab] ?? slots[0];
    const rec = (blob[slot] ?? [])[idx];
    if (rec) deleteStructRecord(slot, rec.id);
  };

  return <KimpackListPage config={config} liveRows={rowsForTab} onDelete={onDelete} />;
}
