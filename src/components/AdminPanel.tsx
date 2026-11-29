import { useState } from 'react';
import { CalendarDays, Lock, Scissors, Settings as SettingsIcon, Users, X } from 'lucide-react';
import type { StoreData } from '@/types';
import { uid } from '@/store';
import AgendaTab from './admin/AgendaTab';
import ServicesTab from './admin/ServicesTab';
import TeamTab from './admin/TeamTab';
import ShopTab from './admin/ShopTab';

type Props = {
  store: StoreData;
  setStore: (updater: (prev: StoreData) => StoreData) => void;
  onClose: () => void;
};

type Tab = 'agenda' | 'servicos' | 'equipe' | 'dados';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'agenda', label: 'Agenda', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'servicos', label: 'Serviços', icon: <Scissors className="w-4 h-4" /> },
  { id: 'equipe', label: 'Equipe', icon: <Users className="w-4 h-4" /> },
  { id: 'dados', label: 'Dados', icon: <SettingsIcon className="w-4 h-4" /> },
];

export default function AdminPanel({ store, setStore, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('agenda');

  return (
    <div className="fixed inset-0 z-[90] bg-ink-950 flex flex-col">
      {/* Header */}
      <div className="border-b border-ink-800 bg-ink-900">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center">
              <Lock className="w-4 h-4 text-ink-950" strokeWidth={2.5} />
            </div>
            <div>
              <p className="font-display text-lg uppercase tracking-wide text-white leading-none">Painel Administrativo</p>
              <p className="text-xs text-neutral-500 mt-0.5">{store.settings.shopName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-ink-700 hover:border-gold-400/50 text-neutral-400 hover:text-gold-400 flex items-center justify-center transition-all tap-scale"
            aria-label="Sair do painel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mx-auto max-w-5xl px-2 overflow-x-auto no-scrollbar">
          <div className="flex gap-1 min-w-max">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                  tab === t.id
                    ? 'border-gold-400 text-gold-400'
                    : 'border-transparent text-neutral-400 hover:text-white'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto admin-scroll">
        <div className="mx-auto max-w-5xl px-4 py-5">
          {tab === 'agenda' && <AgendaTab store={store} setStore={setStore} />}
          {tab === 'servicos' && <ServicesTab store={store} setStore={setStore} />}
          {tab === 'equipe' && <TeamTab store={store} setStore={setStore} />}
          {tab === 'dados' && <ShopTab store={store} setStore={setStore} />}
        </div>
      </div>
    </div>
  );
}

/** Helper passed to tabs to update a single slice. */
export function updateStore(setStore: (updater: (prev: StoreData) => StoreData) => void, patch: Partial<StoreData>) {
  setStore((prev) => ({ ...prev, ...patch }));
}

export { uid };
