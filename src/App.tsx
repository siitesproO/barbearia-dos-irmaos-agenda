import { useState } from 'react';
import { AlertTriangle, Loader2, Scissors } from 'lucide-react';
import type { Appointment } from '@/types';
import { useStore } from '@/useStore';
import Header from '@/components/Header';
import BookingFlow from '@/components/BookingFlow';
import AdminLogin from '@/components/AdminLogin';
import AdminPanel from '@/components/AdminPanel';

export default function App() {
  const { data: store, loading, error, update } = useStore();
  const [adminView, setAdminView] = useState<'closed' | 'login' | 'panel'>('closed');

  const handleConfirm = (apt: Appointment) => {
    update((prev) => ({ ...prev, appointments: [...prev.appointments, apt] }));
  };

  return (
    <div className="min-h-screen bg-ink-950 text-neutral-100 flex flex-col">
      <Header settings={store.settings} onOpenAdmin={() => setAdminView('login')} />

      {error && (
        <div className="mx-auto max-w-3xl w-full px-4 mt-3">
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
          </div>
        </div>
      )}

      <main className="flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-neutral-400 gap-3">
            <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
            <p className="text-sm">Carregando agenda…</p>
          </div>
        ) : (
          <BookingFlow store={store} onConfirm={handleConfirm} />
        )}
      </main>

      <Footer />

      {adminView === 'login' && (
        <AdminLogin
          password={store.settings.panelPassword}
          onSuccess={() => setAdminView('panel')}
          onCancel={() => setAdminView('closed')}
        />
      )}
      {adminView === 'panel' && (
        <AdminPanel store={store} setStore={update} onClose={() => setAdminView('closed')} />
      )}
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ink-800 mt-auto">
      <div className="mx-auto max-w-3xl px-4 py-6 text-center">
        <div className="inline-flex items-center gap-2 text-gold-400/80 mb-1.5">
          <Scissors className="w-4 h-4" />
          <span className="font-display uppercase tracking-widest text-sm">Barbearia Dos Irmãos</span>
        </div>
        <p className="text-xs text-neutral-500">Agendamento online • Andrelândia — MG</p>
      </div>
    </footer>
  );
}
