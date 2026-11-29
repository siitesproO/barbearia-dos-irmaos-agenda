import { useMemo, useState } from 'react';
import { Ban, CalendarPlus, CheckCircle2, Clock, Filter, Plus, X } from 'lucide-react';
import type { Appointment, AppointmentStatus, Barber, StoreData } from '@/types';
import { buildTimeSlots, formatDateLong, priceLabel, toDateKey } from '@/lib';
import { uid } from '@/store';
import Modal from '../Modal';
import Field from '../Field';

type Props = {
  store: StoreData;
  setStore: (updater: (prev: StoreData) => StoreData) => void;
};

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  confirmado: 'bg-green-500/15 text-green-400 border-green-500/30',
  concluido: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  cancelado: 'bg-red-500/15 text-red-400 border-red-500/30',
};
const STATUS_LABELS: Record<AppointmentStatus, string> = {
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
};

export default function AgendaTab({ store, setStore }: Props) {
  const { appointments, barbers, blocks, settings, services } = store;
  const [dateFilter, setDateFilter] = useState<string>(toDateKey(new Date()));
  const [barberFilter, setBarberFilter] = useState<string>('all');
  const [showEncaixe, setShowEncaixe] = useState(false);
  const [showBlock, setShowBlock] = useState(false);

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => a.date === dateFilter)
      .filter((a) => barberFilter === 'all' || a.barberId === barberFilter)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [appointments, dateFilter, barberFilter]);

  const barberName = (id: string) => barbers.find((b) => b.id === id)?.name ?? '—';

  const changeStatus = (id: string, status: AppointmentStatus) => {
    setStore((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
  };

  const removeAppointment = (id: string) => {
    setStore((prev) => ({ ...prev, appointments: prev.appointments.filter((a) => a.id !== id) }));
  };

  const addAppointment = (apt: Appointment) => {
    setStore((prev) => ({ ...prev, appointments: [...prev.appointments, apt] }));
  };

  const addBlock = (block: typeof blocks[number]) => {
    setStore((prev) => ({ ...prev, blocks: [...prev.blocks, block] }));
  };
  const removeBlock = (id: string) => {
    setStore((prev) => ({ ...prev, blocks: prev.blocks.filter((b) => b.id !== id) }));
  };

  const dayBlocks = blocks.filter((b) => b.date === dateFilter);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="rounded-2xl border border-ink-700 bg-ink-900 p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <Filter className="w-4 h-4 text-gold-400" /> Filtros
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs text-neutral-400 mb-1">Data</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full bg-ink-800 border border-ink-600 rounded-xl px-3 py-2.5 text-white focus:border-gold-400 outline-none"
            />
          </label>
          <label className="block">
            <span className="block text-xs text-neutral-400 mb-1">Barbeiro</span>
            <select
              value={barberFilter}
              onChange={(e) => setBarberFilter(e.target.value)}
              className="w-full bg-ink-800 border border-ink-600 rounded-xl px-3 py-2.5 text-white focus:border-gold-400 outline-none"
            >
              <option value="all">Todos</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-sm text-neutral-400">{formatDateLong(dateFilter)}</p>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => setShowEncaixe(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 text-ink-950 font-semibold tap-scale"
        >
          <CalendarPlus className="w-5 h-5" /> Novo Encaixe / Cliente da Hora
        </button>
        <button
          onClick={() => setShowBlock(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-ink-600 text-neutral-200 hover:border-red-500/50 hover:text-red-300 transition-all tap-scale"
        >
          <Ban className="w-5 h-5" /> Bloquear Horário / Folga
        </button>
      </div>

      {/* Blocks for the day */}
      {dayBlocks.length > 0 && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 space-y-2">
          <p className="text-xs uppercase tracking-wide text-red-400/80 font-medium">Bloqueios neste dia</p>
          {dayBlocks.map((b) => (
            <div key={b.id} className="flex items-center justify-between text-sm">
              <span className="text-neutral-300">
                {b.type === 'fullday' ? 'Dia inteiro' : `${b.startTime}–${b.endTime}`} •{' '}
                {b.barberId === 'all' ? 'Todos' : barberName(b.barberId)}
              </span>
              <button onClick={() => removeBlock(b.id)} className="text-red-400 hover:text-red-300 tap-scale p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Appointments */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <p className="text-center text-neutral-500 py-10">Nenhum agendamento para este filtro.</p>
        )}
        {filtered.map((a) => (
          <div key={a.id} className="rounded-2xl border border-ink-700 bg-ink-900 p-4">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display text-lg text-white">{a.time}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_STYLES[a.status]}`}>
                    {STATUS_LABELS[a.status]}
                  </span>
                  {a.walkIn && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-ink-700 text-neutral-300 border border-ink-600">Encaixe</span>
                  )}
                </div>
                <p className="text-white font-medium mt-1">{a.clientName}</p>
                <p className="text-sm text-neutral-400">Barbeiro: {barberName(a.barberId)}</p>
                <p className="text-sm text-neutral-400">{a.services.map((s) => s.name).join(', ')}</p>
                <p className="text-sm text-gold-400/90 mt-0.5">
                  {priceLabel({ price: a.totalPrice, isFromPrice: a.hasFromPriceService, name: '', duration: 0, active: true } as any)} • {a.totalDuration} min
                </p>
                {a.observation && <p className="text-xs text-neutral-500 mt-1 italic">"{a.observation}"</p>}
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="flex gap-1 flex-wrap justify-end">
                  {(['confirmado', 'concluido', 'cancelado'] as AppointmentStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => changeStatus(a.id, st)}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition-all tap-scale ${
                        a.status === st ? STATUS_STYLES[st] : 'border-ink-600 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => removeAppointment(a.id)}
                  className="text-xs text-neutral-500 hover:text-red-400 inline-flex items-center gap-1 tap-scale"
                >
                  <X className="w-3.5 h-3.5" /> Remover
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showEncaixe && (
        <EncaixeModal
          store={store}
          defaultDate={dateFilter}
          barbers={barbers}
          services={services.filter((s) => s.active)}
          onClose={() => setShowEncaixe(false)}
          onAdd={(apt) => {
            addAppointment(apt);
            setShowEncaixe(false);
          }}
        />
      )}
      {showBlock && (
        <BlockModal
          defaultDate={dateFilter}
          barbers={barbers}
          settings={settings}
          onClose={() => setShowBlock(false)}
          onAdd={(b) => {
            addBlock(b);
            setShowBlock(false);
          }}
        />
      )}
    </div>
  );
}

function EncaixeModal({
  store,
  defaultDate,
  barbers,
  services,
  onClose,
  onAdd,
}: {
  store: StoreData;
  defaultDate: string;
  barbers: Barber[];
  services: StoreData['services'];
  onClose: () => void;
  onAdd: (a: Appointment) => void;
}) {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [barberId, setBarberId] = useState(barbers[0]?.id ?? '');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState('');
  const [obs, setObs] = useState('');
  const [svcIds, setSvcIds] = useState<string[]>([]);
  const [err, setErr] = useState('');

  const toggle = (id: string) => setSvcIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const sel = services.filter((s) => svcIds.includes(s.id));
  const totalDuration = sel.reduce((a, s) => a + s.duration, 0);
  const totalPrice = sel.reduce((a, s) => a + s.price, 0);
  const hasFromPrice = sel.some((s) => s.isFromPrice);

  const slots = buildTimeSlots(store.settings);

  const submit = () => {
    setErr('');
    if (!name.trim()) return setErr('Informe o nome do cliente.');
    if (!barberId) return setErr('Selecione um barbeiro.');
    if (!date || !time) return setErr('Selecione data e horário.');
    if (sel.length === 0) return setErr('Selecione ao menos um serviço.');
    const apt: Appointment = {
      id: uid('apt'),
      clientId: uid('cli'),
      clientName: name.trim(),
      clientWhatsapp: whatsapp.replace(/\D/g, ''),
      barberId,
      date,
      time,
      services: sel.map((s) => ({ id: s.id, name: s.name, price: s.price, isFromPrice: s.isFromPrice })),
      totalDuration,
      totalPrice,
      hasFromPriceService: hasFromPrice,
      observation: obs.trim(),
      status: 'confirmado',
      walkIn: true,
      createdAt: Date.now(),
    };
    onAdd(apt);
  };

  return (
    <Modal open onClose={onClose} title="Novo Encaixe" size="lg">
      <div className="space-y-3">
        <Field label="Nome do cliente" value={name} onChange={setName} required placeholder="Ex.: Cliente que chegou" />
        <Field label="WhatsApp" value={whatsapp} onChange={setWhatsapp} type="tel" placeholder="(35) 99999-8888" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data" type="text" value={date} onChange={setDate} hint="YYYY-MM-DD" />
          <label className="block">
            <span className="block text-sm font-medium text-neutral-300 mb-1.5">Horário</span>
            <select value={time} onChange={(e) => setTime(e.target.value)} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none">
              <option value="">Selecionar...</option>
              {slots.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <label className="block">
          <span className="block text-sm font-medium text-neutral-300 mb-1.5">Barbeiro</span>
          <select value={barberId} onChange={(e) => setBarberId(e.target.value)} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none">
            {barbers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <div>
          <span className="block text-sm font-medium text-neutral-300 mb-1.5">Serviços</span>
          <div className="space-y-1.5 max-h-48 overflow-y-auto admin-scroll">
            {services.map((s) => {
              const on = svcIds.includes(s.id);
              return (
                <button key={s.id} onClick={() => toggle(s.id)} className={`w-full text-left px-3 py-2 rounded-lg border text-sm flex items-center justify-between ${on ? 'border-gold-400/60 bg-gold-400/10 text-white' : 'border-ink-600 text-neutral-300'}`}>
                  <span>{s.name}</span>
                  <span className="text-gold-400">{s.isFromPrice ? 'A partir de ' : ''}{s.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </button>
              );
            })}
          </div>
        </div>
        <Field label="Observação" type="textarea" value={obs} onChange={setObs} />
        {err && <p className="text-sm text-red-400">{err}</p>}
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 px-4 py-3 rounded-xl border border-ink-600 text-neutral-300 tap-scale">Cancelar</button>
          <button onClick={submit} className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 text-ink-950 font-semibold inline-flex items-center justify-center gap-2 tap-scale">
            <CheckCircle2 className="w-5 h-5" /> Salvar Encaixe
          </button>
        </div>
      </div>
    </Modal>
  );
}

function BlockModal({
  defaultDate,
  barbers,
  settings,
  onClose,
  onAdd,
}: {
  defaultDate: string;
  barbers: Barber[];
  settings: StoreData['settings'];
  onClose: () => void;
  onAdd: (b: StoreData['blocks'][number]) => void;
}) {
  const [date, setDate] = useState(defaultDate);
  const [barberId, setBarberId] = useState('all');
  const [type, setType] = useState<'fullday' | 'range'>('fullday');
  const [startTime, setStartTime] = useState(settings.openTime);
  const [endTime, setEndTime] = useState(settings.closeTime);

  const slots = buildTimeSlots(settings);

  const submit = () => {
    onAdd({
      id: uid('blk'),
      barberId,
      date,
      type,
      startTime: type === 'range' ? startTime : undefined,
      endTime: type === 'range' ? endTime : undefined,
    });
  };

  return (
    <Modal open onClose={onClose} title="Bloquear Horário / Folga">
      <div className="space-y-3">
        <Field label="Data" type="text" value={date} onChange={setDate} hint="YYYY-MM-DD" />
        <label className="block">
          <span className="block text-sm font-medium text-neutral-300 mb-1.5">Aplicar a</span>
          <select value={barberId} onChange={(e) => setBarberId(e.target.value)} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none">
            <option value="all">Todos os barbeiros</option>
            {barbers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setType('fullday')} className={`px-3 py-2.5 rounded-xl border text-sm ${type === 'fullday' ? 'border-gold-400 bg-gold-400/10 text-white' : 'border-ink-600 text-neutral-300'}`}>Dia inteiro (folga)</button>
          <button onClick={() => setType('range')} className={`px-3 py-2.5 rounded-xl border text-sm ${type === 'range' ? 'border-gold-400 bg-gold-400/10 text-white' : 'border-ink-600 text-neutral-300'}`}>Faixa de horário</button>
        </div>
        {type === 'range' && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-sm font-medium text-neutral-300 mb-1.5">De</span>
              <select value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none">
                {slots.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-neutral-300 mb-1.5">Até</span>
              <select value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white focus:border-gold-400 outline-none">
                {slots.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
        )}
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 px-4 py-3 rounded-xl border border-ink-600 text-neutral-300 tap-scale">Cancelar</button>
          <button onClick={submit} className="flex-1 px-4 py-3 rounded-xl bg-red-500/90 text-white font-semibold inline-flex items-center justify-center gap-2 tap-scale">
            <Ban className="w-5 h-5" /> Bloquear
          </button>
        </div>
      </div>
    </Modal>
  );
}
