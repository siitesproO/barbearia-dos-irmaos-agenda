export type Service = {
  id: string;
  name: string;
  /** Price in reais. When `isFromPrice` is true, this is the starting price. */
  price: number;
  /** Minutes */
  duration: number;
  active: boolean;
  isFromPrice: boolean;
};

export type Barber = {
  id: string;
  name: string;
  /** WhatsApp number, digits only with country code, e.g. "5535999998888" */
  whatsapp: string;
};

export type AppointmentStatus = 'confirmado' | 'concluido' | 'cancelado';

export type Appointment = {
  id: string;
  clientId: string;
  clientName: string;
  clientWhatsapp: string;
  barberId: string; // "any" for sem preferência (resolved on creation)
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  services: { id: string; name: string; price: number; isFromPrice: boolean }[];
  totalDuration: number;
  totalPrice: number;
  hasFromPriceService: boolean;
  observation?: string;
  status: AppointmentStatus;
  /** Created from the admin "encaixe" flow rather than the online booking. */
  walkIn?: boolean;
  createdAt: number;
};

export type Block = {
  id: string;
  barberId: string; // "all" for everyone
  date: string; // YYYY-MM-DD
  /** "fullday" or a time range "HH:mm" */
  type: 'fullday' | 'range';
  startTime?: string;
  endTime?: string;
};

export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Domingo

export type Settings = {
  shopName: string;
  address: string;
  openTime: string; // HH:mm
  closeTime: string; // HH:mm
  slotMinutes: number; // intervalo entre horários
  activeDays: WeekDay[];
  mainWhatsapp: string;
  /** When true, always route WhatsApp to mainWhatsapp; otherwise each barber's own. */
  useMainWhatsappOnly: boolean;
  panelPassword: string;
  hoursLabel: string; // exibição amigável "09h às 19h"
};

export type StoreData = {
  settings: Settings;
  services: Service[];
  barbers: Barber[];
  appointments: Appointment[];
  blocks: Block[];
};

export const WEEKDAY_LABELS: Record<WeekDay, string> = {
  0: 'Domingo',
  1: 'Segunda',
  2: 'Terça',
  3: 'Quarta',
  4: 'Quinta',
  5: 'Sexta',
  6: 'Sábado',
};
