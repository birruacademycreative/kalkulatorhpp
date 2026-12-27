import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_BAHAN, DEFAULT_DAFTAR_JUAL, DEFAULT_RESEP } from '../data/defaults';
import type { BahanItem, DaftarJualItem, KalkulatorDraft, ResepItem } from '../types';

const STORAGE_KEYS = {
  bahan: 'umkm_bahan',
  resep: 'umkm_resep',
  daftarJual: 'umkm_daftar_jual',
  drafts: 'umkm_kalkulator_drafts',
  demoDismissed: 'umkm_demo_dismissed',
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useAppData() {
  const [daftarBahan, setDaftarBahan] = useState<BahanItem[]>(() =>
    safeReadJson<BahanItem[]>(STORAGE_KEYS.bahan, DEFAULT_BAHAN)
  );
  const [daftarResep, setDaftarResep] = useState<ResepItem[]>(() =>
    safeReadJson<ResepItem[]>(STORAGE_KEYS.resep, DEFAULT_RESEP)
  );
  const [daftarHargaJual, setDaftarHargaJual] = useState<DaftarJualItem[]>(() =>
    safeReadJson<DaftarJualItem[]>(STORAGE_KEYS.daftarJual, DEFAULT_DAFTAR_JUAL)
  );
  const [kalkulatorDrafts, setKalkulatorDrafts] = useState<Record<string, KalkulatorDraft>>(() =>
    safeReadJson<Record<string, KalkulatorDraft>>(STORAGE_KEYS.drafts, {})
  );
  const [demoDismissed, setDemoDismissed] = useState<boolean>(() =>
    safeReadJson<boolean>(STORAGE_KEYS.demoDismissed, false)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bahan, JSON.stringify(daftarBahan));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }, [daftarBahan]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.resep, JSON.stringify(daftarResep));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }, [daftarResep]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.daftarJual, JSON.stringify(daftarHargaJual));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }, [daftarHargaJual]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(kalkulatorDrafts));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }, [kalkulatorDrafts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.demoDismissed, JSON.stringify(demoDismissed));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }, [demoDismissed]);

  const hasDemoData =
    !demoDismissed &&
    daftarBahan.some((b) => ['b1', 'b2', 'b3', 'b4', 'bj1'].includes(b.id));

  const saveDraftForResep = useCallback((resepId: string, draft: KalkulatorDraft) => {
    if (!resepId) return;
    setKalkulatorDrafts((prev) => ({ ...prev, [resepId]: draft }));
  }, []);

  const clearAllData = useCallback(() => {
    setDaftarBahan([]);
    setDaftarResep([]);
    setDaftarHargaJual([]);
    setKalkulatorDrafts({});
    setDemoDismissed(true);
  }, []);

  const loadDemoData = useCallback(() => {
    setDaftarBahan(DEFAULT_BAHAN);
    setDaftarResep(DEFAULT_RESEP);
    setDaftarHargaJual(DEFAULT_DAFTAR_JUAL);
    setKalkulatorDrafts({});
    setDemoDismissed(false);
  }, []);

  const dismissDemoBanner = useCallback(() => {
    setDemoDismissed(true);
  }, []);

  const restoreFromBackup = useCallback(
    (payload: {
      daftarBahan: BahanItem[];
      daftarResep: ResepItem[];
      daftarHargaJual: DaftarJualItem[];
    }) => {
      setDaftarBahan(payload.daftarBahan);
      setDaftarResep(payload.daftarResep);
      setDaftarHargaJual(payload.daftarHargaJual);
      setDemoDismissed(true);
    },
    []
  );

  return {
    daftarBahan,
    setDaftarBahan,
    daftarResep,
    setDaftarResep,
    daftarHargaJual,
    setDaftarHargaJual,
    kalkulatorDrafts,
    saveDraftForResep,
    hasDemoData,
    clearAllData,
    loadDemoData,
    dismissDemoBanner,
    restoreFromBackup,
  };
}
