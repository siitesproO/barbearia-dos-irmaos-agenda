import type { Barber, Service, Settings, StoreData } from '@/types';

const LS_KEY = 'barbearia-dos-irmaos:v1';
const SEED_FLAG = 'barbearia-dos-irmaos:seeded';

export const uid = (prefix = 'id'): string =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export const defaultSettings: Settings = {
  shopName: 'Barbearia Dos Irmãos',
  address: 'Praça João Zuquim, 12 - Centro, Andrelândia - MG',
  openTime: '09:00',
  closeTime: '19:00',
  slotMinutes: 30,
  activeDays: [1, 2, 3, 4, 5, 6], // seg–sáb
  mainWhatsapp: '5535999998888',
  useMainWhatsappOnly: false,
  panelPassword: '1234',
  hoursLabel: '09h às 19h',
};

export const defaultServices: Service[] = [
  { id: 'svc_corte', name: 'Corte Masculino', price: 30, duration: 30, active: true, isFromPrice: false },
  { id: 'svc_barba', name: 'Barba Completa', price: 25, duration: 25, active: true, isFromPrice: false },
  { id: 'svc_combo', name: 'Combo Corte + Barba', price: 50, duration: 50, active: true, isFromPrice: false },
  { id: 'svc_sobrancelha', name: 'Sobrancelha na Navalha', price: 10, duration: 10, active: true, isFromPrice: false },
  { id: 'svc_pigmentacao', name: 'Pigmentação / Detalhe de Cor / Tinta', price: 35, duration: 45, active: true, isFromPrice: true },
  { id: 'svc_luzes', name: 'Luzes / Platinado', price: 70, duration: 60, active: true, isFromPrice: true },
];

export const defaultBarbers: Barber[] = [
  { id: 'barb_1', name: 'Barbeiro 1', whatsapp: '5535999997777' },
  { id: 'barb_2', name: 'Barbeiro 2', whatsapp: '5535999996666' },
];

export const defaultData: StoreData = {
  settings: defaultSettings,
  services: defaultServices,
  barbers: defaultBarbers,
  appointments: [],
  blocks: [],
};

/** Initial sample data written to Firebase on first ever load only. */
export function initialSeedData(): StoreData {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

  return {
    ...defaultData,
    appointments: [
      {
        id: uid('apt'),
        clientId: 'cli_sample1',
        clientName: 'João da Silva',
        clientWhatsapp: '5535998887777',
        barberId: 'barb_1',
        date: todayStr,
        time: '10:00',
        services: [{ id: 'svc_corte', name: 'Corte Masculino', price: 30, isFromPrice: false }],
        totalDuration: 30,
        totalPrice: 30,
        hasFromPriceService: false,
        observation: '',
        status: 'confirmado',
        createdAt: Date.now(),
      },
      {
        id: uid('apt'),
        clientId: 'cli_sample2',
        clientName: 'Pedro Martins',
        clientWhatsapp: '5535997776655',
        barberId: 'barb_2',
        date: tStr,
        time: '15:00',
        services: [{ id: 'svc_combo', name: 'Combo Corte + Barba', price: 50, isFromPrice: false }],
        totalDuration: 50,
        totalPrice: 50,
        hasFromPriceService: false,
        observation: 'Barba mais curta nas laterais.',
        status: 'confirmado',
        createdAt: Date.now(),
      },
    ],
  };
}

/** Merge defaults onto a partial/parsed shape so missing fields never crash the UI. */
export function normalizeData(partial: Partial<StoreData> | null | undefined): StoreData {
  if (!partial) return { ...defaultData };
  return {
    settings: { ...defaultSettings, ...(partial.settings ?? {}) },
    services: partial.services?.length ? partial.services : defaultServices,
    barbers: partial.barbers?.length ? partial.barbers : defaultBarbers,
    appointments: partial.appointments ?? [],
    blocks: partial.blocks ?? [],
  };
}

/** One-time localStorage migration: if a previous localStorage app exists and Firebase is empty, import it. */
export function readLegacyLocal(): StoreData | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return normalizeData(parsed);
  } catch {
    return null;
  }
}

export function markSeeded(): void {
  try {
    localStorage.setItem(SEED_FLAG, '1');
  } catch {
    // ignore
  }
}

export function hasSeeded(): boolean {
  try {
    return localStorage.getItem(SEED_FLAG) === '1';
  } catch {
    return false;
  }
}
