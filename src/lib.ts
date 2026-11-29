import type { Appointment, Barber, Block, Service, Settings, StoreData, WeekDay } from '@/types';

export const formatBRL = (value: number): string =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const priceLabel = (s: Service): string =>
  s.isFromPrice ? `A partir de ${formatBRL(s.price)}` : formatBRL(s.price);

/** YYYY-MM-DD for a Date in local time. */
export const toDateKey = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const parseDateKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** "Hoje", "Amanhã", or weekday name + dd/mm. */
export const friendlyDayLabel = (key: string, todayKey: string, tomorrowKey: string): string => {
  if (key === todayKey) return 'Hoje';
  if (key === tomorrowKey) return 'Amanhã';
  const d = parseDateKey(key);
  const weekday = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()];
  return `${weekday} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

/** Build the next N selectable days starting today, respecting active weekdays. */
export const buildSelectableDays = (
  settings: Settings,
  count: number,
): { key: string; date: Date }[] => {
  const days: { key: string; date: Date }[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  let safety = 0;
  while (days.length < count && safety < count + 15) {
    if (settings.activeDays.includes(cursor.getDay() as WeekDay)) {
      days.push({ key: toDateKey(cursor), date: new Date(cursor) });
    }
    cursor.setDate(cursor.getDate() + 1);
    safety++;
  }
  return days;
};

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const buildTimeSlots = (settings: Settings): string[] => {
  const start = toMinutes(settings.openTime);
  const end = toMinutes(settings.closeTime);
  const step = Math.max(5, settings.slotMinutes);
  const slots: string[] = [];
  for (let t = start; t + step <= end; t += step) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
  return slots;
};

const overlap = (aStart: number, aEnd: number, bStart: number, bEnd: number): boolean =>
  aStart < bEnd && bStart < aEnd;

export type SlotStatus = 'free' | 'taken';

export const isSlotBlocked = (
  slot: string,
  totalDuration: number,
  dateKey: string,
  barberId: string,
  appointments: Appointment[],
  blocks: Block[],
): boolean => {
  const slotStart = toMinutes(slot);
  const slotEnd = slotStart + totalDuration;

  // Manual blocks
  for (const b of blocks) {
    if (b.date !== dateKey) continue;
    if (b.barberId !== 'all' && b.barberId !== barberId) continue;
    if (b.type === 'fullday') return true;
    if (b.type === 'range' && b.startTime && b.endTime) {
      const bs = toMinutes(b.startTime);
      const be = toMinutes(b.endTime);
      if (overlap(slotStart, slotEnd, bs, be)) return true;
    }
  }

  // Existing appointments for this barber on this date (not cancelled)
  for (const apt of appointments) {
    if (apt.date !== dateKey) continue;
    if (apt.status === 'cancelado') continue;
    if (apt.barberId !== barberId) continue;
    const aStart = toMinutes(apt.time);
    const aEnd = aStart + apt.totalDuration;
    if (overlap(slotStart, slotEnd, aStart, aEnd)) return true;
  }
  return false;
};

/** When the client picks "Sem preferência", find the first barber with a free slot. */
export const resolveBarberForAny = (
  slot: string,
  totalDuration: number,
  dateKey: string,
  barbers: Barber[],
  appointments: Appointment[],
  blocks: Block[],
): Barber | null => {
  for (const b of barbers) {
    if (!isSlotBlocked(slot, totalDuration, dateKey, b.id, appointments, blocks)) {
      return b;
    }
  }
  return null;
};

export const barberName = (barberId: string, barbers: Barber[]): string => {
  if (barberId === 'any') return 'Sem preferência';
  return barbers.find((b) => b.id === barberId)?.name ?? 'Barbeiro';
};

export const onlyDigits = (s: string): string => s.replace(/\D/g, '');

/** Build a wa.me link with a pre-filled, formatted message. */
export const buildWhatsAppLink = (whatsapp: string, message: string): string => {
  const digits = onlyDigits(whatsapp);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

export const buildAppointmentMessage = (params: {
  shopName: string;
  address: string;
  clientName: string;
  barberName: string;
  dateLabel: string;
  time: string;
  services: { name: string; priceLabel: string }[];
  totalPriceLabel: string;
  hasFromPriceService: boolean;
  observation?: string;
}): string => {
  const lines: string[] = [];
  lines.push(`*${params.shopName}*`);
  lines.push('Novo agendamento confirmado:');
  lines.push('');
  lines.push(`*Cliente:* ${params.clientName}`);
  lines.push(`*Barbeiro:* ${params.barberName}`);
  lines.push(`*Data:* ${params.dateLabel}`);
  lines.push(`*Horário:* ${params.time}`);
  lines.push('*Serviços:*');
  for (const s of params.services) {
    lines.push(`• ${s.name} — ${s.priceLabel}`);
  }
  lines.push(`*Total estimado:* ${params.totalPriceLabel}`);
  if (params.hasFromPriceService) {
    lines.push('');
    lines.push('_Atenção: serviço(s) "Sob avaliação na cadeira". O valor final pode variar conforme avaliação na barbearia._');
  }
  if (params.observation && params.observation.trim()) {
    lines.push('');
    lines.push(`*Observação:* ${params.observation.trim()}`);
  }
  lines.push('');
  lines.push(`*Endereço:* ${params.address}`);
  return lines.join('\n');
};

export const formatDateLong = (key: string): string => {
  const d = parseDateKey(key);
  const weekday = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'][
    d.getDay()
  ];
  return `${weekday}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

export const normalizeWhatsappInput = (raw: string): string => {
  let digits = onlyDigits(raw);
  if (digits.length > 13) digits = digits.slice(0, 13);
  return digits;
};
