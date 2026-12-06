"use client";

import { createContext, useContext, type ReactNode } from "react";
import { brand } from "@/brand";

type StoreSettings = { whatsapp: string };

/** Store settings that come from Supabase rather than the brand file. */
const StoreContext = createContext<StoreSettings>({ whatsapp: brand.whatsapp });

export function StoreProvider({ whatsapp, children }: StoreSettings & { children: ReactNode }) {
  return <StoreContext value={{ whatsapp }}>{children}</StoreContext>;
}

export const useStore = () => useContext(StoreContext);
