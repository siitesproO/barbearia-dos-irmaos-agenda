import { Plus, Trash2, Users } from 'lucide-react';
import type { Barber, StoreData } from '@/types';
import { uid } from '@/store';
import Field from '../Field';

type Props = {
  store: StoreData;
  setStore: (updater: (prev: StoreData) => StoreData) => void;
};

export default function TeamTab({ store, setStore }: Props) {
  const { barbers, settings } = store;

  const updateBarber = (id: string, patch: Partial<Barber>) => {
    setStore((prev) => ({
      ...prev,
      barbers: prev.barbers.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };
  const removeBarber = (id: string) => {
    setStore((prev) => ({ ...prev, barbers: prev.barbers.filter((b) => b.id !== id) }));
  };
  const addBarber = () => {
    setStore((prev) => ({
      ...prev,
      barbers: [...prev.barbers, { id: uid('barb'), name: `Barbeiro ${prev.barbers.length + 1}`, whatsapp: '' }],
    }));
  };
  const updateSettings = (patch: Partial<StoreData['settings']>) => {
    setStore((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-gold-400" />
          <h2 className="font-display text-lg uppercase tracking-wide text-white">Equipe e WhatsApp</h2>
        </div>
        <button onClick={addBarber} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gold-400 text-ink-950 text-sm font-semibold tap-scale">
          <Plus className="w-4 h-4" /> Adicionar
        </button>
      </div>

      {/* Main whatsapp */}
      <div className="rounded-2xl border border-gold-400/30 bg-gold-400/5 p-4 space-y-3">
        <p className="font-display text-sm uppercase tracking-wide text-gold-400">WhatsApp Principal da Barbearia</p>
        <Field label="Número (com DDI e DDD)" value={settings.mainWhatsapp} onChange={(v) => updateSettings({ mainWhatsapp: v.replace(/\D/g, '') })} prefix="+55" placeholder="5535999998888" />
        <label className="flex items-center gap-2.5 cursor-pointer rounded-xl border border-ink-600 px-3 py-2.5 hover:border-gold-400/40 transition-colors">
          <input
            type="checkbox"
            checked={settings.useMainWhatsappOnly}
            onChange={(e) => updateSettings({ useMainWhatsappOnly: e.target.checked })}
            className="accent-gold-400 w-4 h-4"
          />
          <span className="text-sm text-neutral-200">Usar apenas o WhatsApp principal para todos os barbeiros</span>
        </label>
      </div>

      {/* Barbers */}
      <div className="space-y-3">
        {barbers.map((b, i) => (
          <div key={b.id} className="rounded-2xl border border-ink-700 bg-ink-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wide text-neutral-500">Barbeiro {i + 1}</span>
              <button onClick={() => removeBarber(b.id)} className="text-neutral-500 hover:text-red-400 tap-scale">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <Field label="Nome" value={b.name} onChange={(v) => updateBarber(b.id, { name: v })} />
            <Field
              label="WhatsApp individual"
              value={b.whatsapp}
              onChange={(v) => updateBarber(b.id, { whatsapp: v.replace(/\D/g, '') })}
              prefix="+55"
              placeholder="5535999997777"
              hint={settings.useMainWhatsappOnly ? 'Não usado enquanto a opção acima estiver ativa.' : 'Usado ao confirmar agendamento deste barbeiro.'}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
