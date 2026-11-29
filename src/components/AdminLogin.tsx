import { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';

type Props = {
  password: string;
  onSuccess: () => void;
  onCancel: () => void;
};

export default function AdminLogin({ password, onSuccess, onCancel }: Props) {
  const [value, setValue] = useState('');
  const [err, setErr] = useState('');

  const submit = () => {
    if (value === password) onSuccess();
    else setErr('Senha incorreta. Tente novamente.');
  };

  return (
    <div className="fixed inset-0 z-[95] bg-ink-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-scale-in">
        <button onClick={onCancel} className="inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white mb-6 tap-scale">
          <ArrowLeft className="w-4 h-4" /> Voltar ao agendamento
        </button>
        <div className="rounded-2xl border border-ink-700 bg-ink-900 p-6 shadow-card">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-300 to-gold-600 flex items-center justify-center shadow-glow mb-4">
            <Lock className="w-7 h-7 text-ink-950" strokeWidth={2.5} />
          </div>
          <h2 className="font-display text-xl uppercase tracking-wide text-white text-center">Painel Administrativo</h2>
          <p className="text-sm text-neutral-400 text-center mt-1 mb-5">Digite a senha para acessar.</p>
          <input
            type="password"
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setErr('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Senha"
            className="w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white text-center tracking-widest focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30 outline-none transition-all"
          />
          {err && <p className="text-sm text-red-400 text-center mt-2">{err}</p>}
          <button
            onClick={submit}
            className="w-full mt-4 px-5 py-3.5 rounded-xl bg-gradient-to-r from-gold-300 to-gold-500 text-ink-950 font-semibold tap-scale"
          >
            Entrar
          </button>
        </div>
      </div>
    </div>
  );
}
