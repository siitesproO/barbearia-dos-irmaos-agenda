import { Clock, MapPin, Scissors } from 'lucide-react';
import type { Settings } from '@/types';

type Props = {
  settings: Settings;
  onOpenAdmin: () => void;
};

export default function Header({ settings, onOpenAdmin }: Props) {
  return (
    <header className="sticky top-0 z-40 bg-ink-950/90 backdrop-blur-md border-b border-ink-800">
      <div className="mx-auto max-w-3xl px-4">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center shadow-glow">
                <Scissors className="w-6 h-6 text-ink-950" strokeWidth={2.5} />
              </div>
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl uppercase tracking-wide text-white truncate">
                {settings.shopName}
              </h1>
              <p className="text-xs text-gold-400/90 font-medium tracking-wide">AGENDAMENTO ONLINE</p>
            </div>
          </div>

          <button
            onClick={onOpenAdmin}
            aria-label="Painel Administrativo"
            className="shrink-0 w-10 h-10 rounded-xl border border-ink-700 hover:border-gold-400/50 hover:bg-ink-800 flex items-center justify-center text-neutral-500 hover:text-gold-400 transition-all tap-scale"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 pb-3 text-sm text-neutral-400">
          <div className="flex items-start gap-1.5 min-w-0">
            <MapPin className="w-4 h-4 text-gold-400/80 shrink-0 mt-0.5" />
            <span className="truncate">{settings.address}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Clock className="w-4 h-4 text-gold-400/80" />
            <span>{settings.hoursLabel}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
