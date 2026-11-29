import { useState } from 'react';
import { Plus, Scissors, Trash2 } from 'lucide-react';
import type { Service, StoreData } from '@/types';
import { uid } from '@/store';
import Field from '../Field';

type Props = {
  store: StoreData;
  setStore: (updater: (prev: StoreData) => StoreData) => void;
};

export default function ServicesTab({ store, setStore }: Props) {
  const { services } = store;

  const update = (id: string, patch: Partial<Service>) => {
    setStore((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };
  const remove = (id: string) => {
    setStore((prev) => ({ ...prev, services: prev.services.filter((s) => s.id !== id) }));
  };
  const add = () => {
    const svc: Service = {
      id: uid('svc'),
      name: 'Novo serviço',
      price: 0,
      duration: 30,
      active: true,
      isFromPrice: false,
    };
    setStore((prev) => ({ ...prev, services: [...prev.services, svc] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scissors className="w-5 h-5 text-gold-400" />
          <h2 className="font-display text-lg uppercase tracking-wide text-white">Serviços e Valores</h2>
        </div>
        <button onClick={add} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gold-400 text-ink-950 text-sm font-semibold tap-scale">
          <Plus className="w-4 h-4" /> Novo
        </button>
      </div>

      <div className="space-y-3">
        {services.map((s) => (
          <div key={s.id} className="rounded-2xl border border-ink-700 bg-ink-900 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-wide text-neutral-500">Serviço</span>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={s.active}
                    onChange={(e) => update(s.id, { active: e.target.checked })}
                    className="accent-gold-400 w-4 h-4"
                  />
                  Ativo
                </label>
                <button onClick={() => remove(s.id)} className="text-neutral-500 hover:text-red-400 tap-scale">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <Field label="Nome" value={s.name} onChange={(v) => update(s.id, { name: v })} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Preço (R$)" type="number" value={String(s.price)} onChange={(v) => update(s.id, { price: Number(v) || 0 })} />
              <Field label="Duração (min)" type="number" value={String(s.duration)} onChange={(v) => update(s.id, { duration: Number(v) || 0 })} />
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer rounded-xl border border-ink-600 px-3 py-2.5 hover:border-gold-400/40 transition-colors">
              <input
                type="checkbox"
                checked={s.isFromPrice}
                onChange={(e) => update(s.id, { isFromPrice: e.target.checked })}
                className="accent-gold-400 w-4 h-4"
              />
              <span className="text-sm text-neutral-200">A partir de / Sob avaliação na cadeira</span>
            </label>
            {s.isFromPrice && (
              <p className="text-xs text-amber-300/80 flex items-start gap-1.5">
                Será exibido como "A partir de R$ …" com a tag "Sob avaliação na cadeira".
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
