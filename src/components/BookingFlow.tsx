import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Info,
  MessageCircle,
  Search,
  Sparkles,
  User,
  UserCircle2,
  Users,
} from 'lucide-react';
import type { Appointment, Barber, Block, Service, Settings, StoreData } from '@/types';
import {
  barberName,
  buildAppointmentMessage,
  buildSelectableDays,
  buildTimeSlots,
  buildWhatsAppLink,
  formatDateLong,
  friendlyDayLabel,
  isSlotBlocked,
  priceLabel,
  resolveBarberForAny,
  toDateKey,
} from '@/lib';
import { uid } from '@/store';

type Props = {
  store: StoreData;
  onConfirm: (apt: Appointment) => void;
};

type Step = 1 | 2 | 3 | 4 | 5;

const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: 'Serviços' },
  { id: 2, label: 'Barbeiro' },
  { id: 3, label: 'Data e Hora' },
  { id: 4, label: 'Seus Dados' },
  { id: 5, label: 'Confirmação' },
];

export default function BookingFlow({ store, onConfirm }: Props) {
  const { settings, services, barbers, appointments, blocks } = store;
  const activeServices = services.filter((s) => s.active);

  const [step, setStep] = useState<Step>(1);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [barberId, setBarberId] = useState<string>('any');
  const [dayKey, setDayKey] = useState<string>('');
  const [slot, setSlot] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientWhatsapp, setClientWhatsapp] = useState('');
  const [observation, setObservation] = useState('');
  const [confirmedAppt, setConfirmedAppt] = useState<Appointment | null>(null);
  const [resolvedBarber, setResolvedBarber] = useState<Barber | null>(null);
  const [error, setError] = useState('');

  const selectedServices = useMemo(
    () => activeServices.filter((s) => selectedServiceIds.includes(s.id)),
    [activeServices, selectedServiceIds],
  );
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.duration, 0);
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const hasFromPriceService = selectedServices.some((s) => s.isFromPrice);

  const days = useMemo(() => buildSelectableDays(settings, 60), [settings]);
  const todayKey = toDateKey(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = toDateKey(tomorrow);

  const slots = useMemo(() => buildTimeSlots(settings), [settings]);

  // Effective barber id for availability check (if "any", check all)
  const isSlotFreeForChoice = (s: string): boolean => {
    if (barberId === 'any') {
      return resolveBarberForAny(s, totalDuration, dayKey, barbers, appointments, blocks) !== null;
    }
    return !isSlotBlocked(s, totalDuration, dayKey, barberId, appointments, blocks);
  };

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const goNext = () => {
    setError('');
    if (step === 1 && selectedServices.length === 0) {
      setError('Escolha pelo menos um serviço para continuar.');
      return;
    }
    if (step === 2) {
      // reset date/slot when barber changes
      setDayKey('');
      setSlot('');
    }
    if (step === 3) {
      if (!dayKey || !slot) {
        setError('Escolha uma data e um horário disponível.');
        return;
      }
    }
    if (step === 4) {
      if (!clientName.trim() || !clientWhatsapp.trim()) {
        setError('Informe seu nome e WhatsApp para confirmar.');
        return;
      }
      doConfirm();
      return;
    }
    setStep((s) => (Math.min(5, s + 1) as Step));
  };

  const goBack = () => {
    setError('');
    setStep((s) => (Math.max(1, s - 1) as Step));
  };

  const doConfirm = () => {
    let barber = barberId === 'any' ? resolveBarberForAny(slot, totalDuration, dayKey, barbers, appointments, blocks) : barbers.find((b) => b.id === barberId) ?? null;
    if (!barber) {
      setError('Esse horário acabou de ser preenchido. Volte e escolha outro.');
      return;
    }
    const apt: Appointment = {
      id: uid('apt'),
      clientId: uid('cli'),
      clientName: clientName.trim(),
      clientWhatsapp: clientWhatsapp.replace(/\D/g, ''),
      barberId: barber.id,
      date: dayKey,
      time: slot,
      services: selectedServices.map((s) => ({ id: s.id, name: s.name, price: s.price, isFromPrice: s.isFromPrice })),
      totalDuration,
      totalPrice,
      hasFromPriceService,
      observation: observation.trim(),
      status: 'confirmado',
      createdAt: Date.now(),
    };
    setResolvedBarber(barber);
    setConfirmedAppt(apt);
    onConfirm(apt);
    setStep(5);
  };

  const restart = () => {
    setStep(1);
    setSelectedServiceIds([]);
    setBarberId('any');
    setDayKey('');
    setSlot('');
    setClientName('');
    setClientWhatsapp('');
    setObservation('');
    setConfirmedAppt(null);
    setResolvedBarber(null);
    setError('');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-5">
      {/* Stepper */}
      {step < 5 && (
        <div className="mb-6">
          <div className="flex items-center justify-between gap-1">
            {STEPS.slice(0, 4).map((s, i) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <div key={s.id} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                        active
                          ? 'bg-gold-400 text-ink-950 shadow-glow'
                          : done
                          ? 'bg-gold-400/20 text-gold-400 border border-gold-400/40'
                          : 'bg-ink-800 text-neutral-500 border border-ink-700'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" /> : i + 1}
                    </div>
                    <span className={`text-[10px] sm:text-xs font-medium ${active ? 'text-white' : 'text-neutral-500'}`}>
                      {s.label}
                    </span>
                  </div>
                  {i < 3 && (
                    <div className={`flex-1 h-0.5 mx-1.5 rounded-full ${done ? 'bg-gold-400/50' : 'bg-ink-700'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 1 — Services */}
      {step === 1 && (
        <div className="animate-fade-in space-y-3">
          <SectionTitle icon={<Sparkles className="w-5 h-5" />} title="Escolha os serviços" subtitle="Marque um ou mais. O tempo e o valor somam automaticamente." />
          {activeServices.map((s) => {
            const checked = selectedServiceIds.includes(s.id);
            return (
              <button
                key={s.id}
                onClick={() => toggleService(s.id)}
                className={`w-full text-left rounded-2xl border p-4 transition-all tap-scale ${
                  checked ? 'border-gold-400/60 bg-gold-400/10 shadow-glow' : 'border-ink-700 bg-ink-900 hover:border-ink-600'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                      checked ? 'bg-gold-400 border-gold-400' : 'border-ink-600 bg-ink-800'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5 text-ink-950" strokeWidth={3} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-display text-base sm:text-lg uppercase tracking-wide text-white">{s.name}</span>
                      <span className="font-semibold text-gold-400 whitespace-nowrap">{priceLabel(s)}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                        <Clock className="w-3.5 h-3.5" /> {s.duration} min
                      </span>
                      {s.isFromPrice && (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          <Info className="w-3 h-3" /> Sob avaliação na cadeira
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}

          {hasFromPriceService && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs sm:text-sm text-amber-200/90 flex gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Valor estimado. O preço final pode variar conforme o tamanho do cabelo, detalhe de tinta/cor e produto utilizado. O ajuste é feito na barbearia após avaliação.
              </span>
            </div>
          )}

          <SummaryBar
            show={selectedServices.length > 0}
            duration={totalDuration}
            price={totalPrice}
            hasFromPrice={hasFromPriceService}
          />
        </div>
      )}

      {/* Step 2 — Barber */}
      {step === 2 && (
        <div className="animate-fade-in space-y-3">
          <SectionTitle icon={<UserCircle2 className="w-5 h-5" />} title="Quem vai atender?" subtitle="Escolha um barbeiro ou deixe o sistema achar o primeiro disponível." />
          <BarberCard
            id="any"
            name="Sem preferência"
            subtitle="Primeiro barbeiro disponível"
            selected={barberId === 'any'}
            onSelect={() => setBarberId('any')}
            icon={<Users className="w-6 h-6" />}
          />
          {barbers.map((b) => (
            <BarberCard
              key={b.id}
              id={b.id}
              name={b.name}
              subtitle="Barbeiro"
              selected={barberId === b.id}
              onSelect={() => setBarberId(b.id)}
              icon={<User className="w-6 h-6" />}
            />
          ))}
          <SummaryBar show duration={totalDuration} price={totalPrice} hasFromPrice={hasFromPriceService} />
        </div>
      )}

      {/* Step 3 — Date & time */}
      {step === 3 && (
        <div className="animate-fade-in space-y-4">
          <SectionTitle icon={<CalendarDays className="w-5 h-5" />} title="Escolha data e horário" subtitle="Horários já agendados ou bloqueados não aparecem." />

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {days.map((d) => {
              const selected = dayKey === d.key;
              return (
                <button
                  key={d.key}
                  onClick={() => {
                    setDayKey(d.key);
                    setSlot('');
                  }}
                  className={`shrink-0 w-[72px] rounded-xl border py-2.5 px-1 text-center transition-all tap-scale ${
                    selected ? 'border-gold-400 bg-gold-400/15 shadow-glow' : 'border-ink-700 bg-ink-900 hover:border-ink-600'
                  }`}
                >
                  <span className={`block text-[11px] font-medium ${selected ? 'text-gold-400' : 'text-neutral-400'}`}>
                    {friendlyDayLabel(d.key, todayKey, tomorrowKey).split(' ')[0]}
                  </span>
                  <span className={`block font-display text-lg uppercase ${selected ? 'text-white' : 'text-neutral-300'}`}>
                    {friendlyDayLabel(d.key, todayKey, tomorrowKey).split(' ')[1] ?? ''}
                  </span>
                </button>
              );
            })}
          </div>

          {!dayKey && (
            <p className="text-center text-sm text-neutral-500 py-8">Selecione um dia para ver os horários.</p>
          )}

          {dayKey && (
            <div className="animate-fade-in">
              <p className="text-sm text-neutral-400 mb-2 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-gold-400" /> {formatDateLong(dayKey)}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((s) => {
                  const free = isSlotFreeForChoice(s);
                  const selected = slot === s;
                  if (!free) return null;
                  return (
                    <button
                      key={s}
                      onClick={() => setSlot(s)}
                      className={`rounded-xl border py-2.5 text-center font-medium transition-all tap-scale ${
                        selected
                          ? 'border-gold-400 bg-gold-400 text-ink-950 shadow-glow'
                          : 'border-ink-700 bg-ink-900 text-neutral-200 hover:border-gold-400/50 hover:text-white'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
                {slots.every((s) => !isSlotFreeForChoice(s)) && (
                  <div className="col-span-full text-center text-sm text-neutral-500 py-6">
                    Nenhum horário livre para este barbeiro neste dia. Tente outro dia ou escolha "Sem preferência".
                  </div>
                )}
              </div>
            </div>
          )}

          <SummaryBar show duration={totalDuration} price={totalPrice} hasFromPrice={hasFromPriceService} />
        </div>
      )}

      {/* Step 4 — Client info */}
      {step === 4 && (
        <div className="animate-fade-in space-y-4">
          <SectionTitle icon={<User className="w-5 h-5" />} title="Seus dados" subtitle="Precisamos do seu nome e WhatsApp para confirmar." />

          <div className="space-y-3">
            <LabeledInput label="Nome completo" required value={clientName} onChange={setClientName} placeholder="Ex.: João da Silva" />
            <LabeledInput
              label="WhatsApp"
              required
              value={clientWhatsapp}
              onChange={setClientWhatsapp}
              placeholder="(35) 99999-8888"
              type="tel"
            />
            <label className="block">
              <span className="block text-sm font-medium text-neutral-300 mb-1.5">Observação (opcional)</span>
              <textarea
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                rows={3}
                placeholder="Ex.: detalhe de cor/tinta, estilo do corte ou preferência"
                className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30 outline-none transition-all resize-none"
              />
            </label>
          </div>

          {/* Recap */}
          <div className="rounded-2xl border border-ink-700 bg-ink-900 p-4 space-y-2">
            <p className="font-display text-sm uppercase tracking-wide text-gold-400 mb-1">Resumo</p>
            <RecapLine label="Serviços" value={selectedServices.map((s) => s.name).join(', ')} />
            <RecapLine label="Barbeiro" value={barberName(barberId, barbers)} />
            <RecapLine label="Data" value={dayKey ? formatDateLong(dayKey) : '—'} />
            <RecapLine label="Horário" value={slot} />
            <RecapLine label="Duração" value={`${totalDuration} min`} />
            <RecapLine label={hasFromPriceService ? 'Total estimado' : 'Total'} value={priceLabel({ price: totalPrice, isFromPrice: hasFromPriceService } as any)} />
          </div>
        </div>
      )}

      {/* Step 5 — Confirmation */}
      {step === 5 && confirmedAppt && resolvedBarber && (
        <Confirmation
          appt={confirmedAppt}
          barber={resolvedBarber}
          barbers={barbers}
          settings={settings}
          dayLabel={friendlyDayLabel(confirmedAppt.date, todayKey, tomorrowKey)}
          dateLong={formatDateLong(confirmedAppt.date)}
          onRestart={restart}
        />
      )}

      {/* Error */}
      {error && step < 5 && (
        <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300 flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Nav buttons */}
      {step < 5 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-ink-950/90 backdrop-blur-md border-t border-ink-800">
          <div className="mx-auto max-w-3xl px-4 py-3 flex items-center gap-3">
            {step > 1 && (
              <button
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-ink-700 text-neutral-300 hover:border-ink-600 hover:text-white transition-all tap-scale"
              >
                <ArrowLeft className="w-4 h-4" /> Voltar
              </button>
            )}
            <button
              onClick={goNext}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 text-ink-950 font-semibold shadow-glow hover:from-gold-400 hover:to-gold-600 transition-all tap-scale"
            >
              {step === 4 ? <>Confirmar Agendamento <Check className="w-5 h-5" /></> : <>Continuar <ArrowRight className="w-5 h-5" /></>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-3 mb-1">
      <div className="w-10 h-10 rounded-xl bg-ink-800 border border-ink-700 flex items-center justify-center text-gold-400 shrink-0">{icon}</div>
      <div>
        <h2 className="font-display text-xl sm:text-2xl uppercase tracking-wide text-white leading-tight">{title}</h2>
        <p className="text-sm text-neutral-400">{subtitle}</p>
      </div>
    </div>
  );
}

function SummaryBar({ show, duration, price, hasFromPrice }: { show: boolean; duration: number; price: number; hasFromPrice: boolean }) {
  if (!show) return null;
  return (
    <div className="mt-2 rounded-xl bg-ink-800/60 border border-ink-700 px-4 py-3 flex items-center justify-between text-sm">
      <span className="inline-flex items-center gap-1.5 text-neutral-400">
        <Clock className="w-4 h-4 text-gold-400" /> {duration} min
      </span>
      <span className="font-display text-lg uppercase tracking-wide text-gold-400">
        {hasFromPrice ? 'A partir de ' : ''}{price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
      </span>
    </div>
  );
}

function BarberCard({ name, subtitle, selected, onSelect, icon }: { id: string; name: string; subtitle: string; selected: boolean; onSelect: () => void; icon: React.ReactNode }) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left rounded-2xl border p-4 flex items-center gap-3 transition-all tap-scale ${
        selected ? 'border-gold-400/60 bg-gold-400/10 shadow-glow' : 'border-ink-700 bg-ink-900 hover:border-ink-600'
      }`}
    >
      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${selected ? 'bg-gold-400 text-ink-950' : 'bg-ink-800 text-neutral-400'}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-display text-lg uppercase tracking-wide text-white truncate">{name}</p>
        <p className="text-xs text-neutral-400">{subtitle}</p>
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${selected ? 'border-gold-400 bg-gold-400' : 'border-ink-600'}`}>
        {selected && <div className="w-2 h-2 rounded-full bg-ink-950" />}
      </div>
    </button>
  );
}

function LabeledInput({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: 'text' | 'tel';
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-neutral-300 mb-1.5">
        {label} {required && <span className="text-gold-400">*</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30 outline-none transition-all"
      />
    </label>
  );
}

function RecapLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-neutral-400 shrink-0">{label}</span>
      <span className="text-white text-right font-medium">{value}</span>
    </div>
  );
}

function Confirmation({
  appt,
  barber,
  barbers,
  settings,
  dayLabel,
  dateLong,
  onRestart,
}: {
  appt: Appointment;
  barber: Barber;
  barbers: Barber[];
  settings: Settings;
  dayLabel: string;
  dateLong: string;
  onRestart: () => void;
}) {
  const serviceLines = appt.services.map((s) => ({
    name: s.name,
    priceLabel: s.isFromPrice ? `A partir de ${s.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}` : s.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
  }));
  const totalPriceLabel = appt.hasFromPriceService
    ? `A partir de ${appt.totalPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`
    : appt.totalPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const messageFor = (targetWhatsapp: string, targetName: string) =>
    buildAppointmentMessage({
      shopName: settings.shopName,
      address: settings.address,
      clientName: appt.clientName,
      barberName: targetName,
      dateLabel: `${dayLabel} (${dateLong})`,
      time: appt.time,
      services: serviceLines,
      totalPriceLabel,
      hasFromPriceService: appt.hasFromPriceService,
      observation: appt.observation,
    });

  const primaryWhatsapp = settings.useMainWhatsappOnly ? settings.mainWhatsapp : barber.whatsapp || settings.mainWhatsapp;
  const primaryName = settings.useMainWhatsappOnly ? settings.shopName : barber.name;
  const primaryLink = buildWhatsAppLink(primaryWhatsapp, messageFor(primaryWhatsapp, primaryName));

  return (
    <div className="animate-fade-in space-y-5">
      {/* Success */}
      <div className="text-center pt-4">
        <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center shadow-glow mb-3">
          <Check className="w-8 h-8 text-ink-950" strokeWidth={3} />
        </div>
        <h2 className="font-display text-2xl uppercase tracking-wide text-white">Agendamento Confirmado!</h2>
        <p className="text-sm text-neutral-400 mt-1">
          {dateLong} às {appt.time} — {barber.name}
        </p>
      </div>

      {appt.hasFromPriceService && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-sm text-amber-200/90 flex gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Este agendamento contém serviço(s) <strong>Sob avaliação na cadeira</strong>. O valor final será ajustado na barbearia.</span>
        </div>
      )}

      {/* Summary card */}
      <div className="rounded-2xl border border-ink-700 bg-ink-900 p-4 space-y-2">
        <p className="font-display text-sm uppercase tracking-wide text-gold-400 mb-1">Detalhes</p>
        <RecapLine label="Cliente" value={appt.clientName} />
        <RecapLine label="Barbeiro" value={barber.name} />
        <RecapLine label="Data" value={dateLong} />
        <RecapLine label="Horário" value={appt.time} />
        <RecapLine label="Serviços" value={appt.services.map((s) => s.name).join(', ')} />
        <RecapLine label="Duração" value={`${appt.totalDuration} min`} />
        <RecapLine label={appt.hasFromPriceService ? 'Total estimado' : 'Total'} value={totalPriceLabel} />
        {appt.observation && <RecapLine label="Observação" value={appt.observation} />}
      </div>

      {/* Primary WhatsApp CTA */}
      <div>
        <a
          href={primaryLink}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-4 rounded-xl bg-green-500 text-white font-semibold shadow-lg hover:bg-green-600 transition-all tap-scale"
        >
          <MessageCircle className="w-5 h-5" />
          Enviar comprovante no WhatsApp
        </a>
        <p className="text-center text-xs text-neutral-500 mt-1.5">
          {settings.useMainWhatsappOnly ? 'Será enviado para o WhatsApp da barbearia.' : `Enviado para ${barber.name}.`}
        </p>
      </div>

      {/* Secondary: other targets */}
      {!settings.useMainWhatsappOnly && (
        <details className="rounded-xl border border-ink-700 bg-ink-900 overflow-hidden">
          <summary className="px-4 py-3 text-sm text-neutral-300 cursor-pointer flex items-center gap-2 list-none">
            <Search className="w-4 h-4 text-gold-400" /> Enviar para outro WhatsApp
          </summary>
          <div className="px-4 pb-4 space-y-2">
            {barbers.map((b) => (
              <a
                key={b.id}
                href={buildWhatsAppLink(b.whatsapp, messageFor(b.whatsapp, b.name))}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center px-4 py-2.5 rounded-lg border border-ink-600 text-neutral-200 hover:border-gold-400/50 hover:text-white transition-all text-sm"
              >
                {b.name}
              </a>
            ))}
            <a
              href={buildWhatsAppLink(settings.mainWhatsapp, messageFor(settings.mainWhatsapp, settings.shopName))}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center px-4 py-2.5 rounded-lg border border-ink-600 text-neutral-200 hover:border-gold-400/50 hover:text-white transition-all text-sm"
            >
              WhatsApp principal da barbearia
            </a>
          </div>
        </details>
      )}

      <button
        onClick={onRestart}
        className="w-full px-5 py-3 rounded-xl border border-ink-700 text-neutral-300 hover:border-ink-600 hover:text-white transition-all tap-scale"
      >
        Fazer outro agendamento
      </button>
    </div>
  );
}
