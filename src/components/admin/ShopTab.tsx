import { Lock, Store } from 'lucide-react';
import type { Settings, StoreData, WeekDay } from '@/types';
import { WEEKDAY_LABELS } from '@/types';
import Field from '../Field';

type Props = {
  store: StoreData;
  setStore: (updater: (prev: StoreData) => StoreData) => void;
};

const ALL_DAYS: WeekDay[] = [0, 1, 2, 3, 4, 5, 6];

export default function ShopTab({ store, setStore }: Props) {
  const { settings } = store;
  const update = (patch: Partial<Settings>) => setStore((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  const toggleDay = (day: WeekDay) => {
    const present = settings.activeDays.includes(day);
    const next = present ? settings.activeDays.filter((d) => d !== day) : [...settings.activeDays, day].sort();
    update({ activeDays: next as WeekDay[] });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Store className="w-5 h-5 text-gold-400" />
        <h2 className="font-display text-lg uppercase tracking-wide text-white">Dados da Barbearia</h2>
      </div>

      <div className="rounded-2xl border border-ink-700 bg-ink-900 p-4 space-y-3">
        <Field label="Nome da barbearia" value={settings.shopName} onChange={(v) => update({ shopName: v })} />
        <Field label="Endereço completo" type="textarea" value={settings.address} onChange={(v) => update({ address: v })} />
        <Field label="Rótulo de horário (exibição)" value={settings.hoursLabel} onChange={(v) => update({ hoursLabel: v })} hint="Texto curto mostrado no cabeçalho, ex.: 09h às 19h" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <label className="block">
            <span className="block text-sm font-medium text-neutral-300 mb-1.5">Abertura</span>
            <input type="time" value={settings.openTime} onChange={(e) => update({ openTime: e.target.value })} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none" />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-neutral-300 mb-1.5">Fechamento</span>
            <input type="time" value={settings.closeTime} onChange={(e) => update({ closeTime: e.target.value })} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none" />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-neutral-300 mb-1.5">Intervalo (min)</span>
            <input type="number" value={settings.slotMinutes} onChange={(e) => update({ slotMinutes: Number(e.target.value) || 30 })} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none" />
          </label>
        </div>
      </div>

      {/* Active days */}
      <div className="rounded-2xl border border-ink-700 bg-ink-900 p-4">
        <p className="text-sm font-medium text-neutral-300 mb-3">Dias da semana que abrem</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ALL_DAYS.map((d) => {
            const on = settings.activeDays.includes(d);
            return (
              <button
                key={d}
                onClick={() => toggleDay(d)}
                className={`px-3 py-2.5 rounded-xl border text-sm transition-all tap-scale ${on ? 'border-gold-400 bg-gold-400/10 text-white' : 'border-ink-600 text-neutral-400'}`}
              >
                {WEEKDAY_LABELS[d]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Password */}
      <div className="rounded-2xl border border-ink-700 bg-ink-900 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-gold-400" />
          <p className="font-display text-sm uppercase tracking-wide text-white">Senha do Painel</p>
        </div>
        <Field label="Senha" type="password" value={settings.panelPassword} onChange={(v) => update({ panelPassword: v })} hint="Alteração entra em vigor na próxima vez que abrir o painel." />
      </div>
    </div>
  );
}
