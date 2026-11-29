type Props = {
  label: string;
  type?: 'text' | 'tel' | 'password' | 'number' | 'time' | 'textarea';
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  prefix?: string;
};

export default function Field({ label, type = 'text', value, onChange, placeholder, required, hint, prefix }: Props) {
  const base =
    'w-full bg-ink-800 border border-ink-600 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30 outline-none transition-all';
  return (
    <label className="block">
      <span className="block text-sm font-medium text-neutral-300 mb-1.5">
        {label} {required && <span className="text-gold-400">*</span>}
      </span>
      {type === 'textarea' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className={`${base} resize-none`}
        />
      ) : (
        <div className="relative flex">
          {prefix && (
            <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-ink-600 bg-ink-700 text-neutral-400 text-sm">
              {prefix}
            </span>
          )}
          <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            required={required}
            className={`${base} ${prefix ? 'rounded-l-none' : ''} ${
              type === 'number' ? 'appearance-none' : ''
            }`}
          />
        </div>
      )}
      {hint && <span className="block text-xs text-neutral-500 mt-1.5 leading-relaxed">{hint}</span>}
    </label>
  );
}
