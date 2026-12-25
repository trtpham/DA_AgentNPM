import { STATUS_LABELS } from '@bookhub/shared';
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef, useId } from 'react';
import { Motif } from './Motif';

type Variant = 'primary' | 'secondary' | 'quiet';
const VARIANTS: Record<Variant, string> = {
  primary: 'rounded-full bg-brand px-6 py-2.5 text-white hover:bg-brand-dark disabled:bg-stone-300',
  secondary: 'rounded-full border-2 border-stone-300 bg-white px-5 py-2 text-ink hover:border-brand disabled:text-stone-400',
  quiet: 'px-3 py-2 text-brand underline decoration-hoe decoration-2 underline-offset-4 hover:decoration-son disabled:text-stone-400',
};

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={`font-display text-xl leading-none transition-colors active:translate-y-px disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`} {...props} />;
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string };

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field({ label, error, className = '', ...props }, ref) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input id={id} ref={ref} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="w-full rounded border border-stone-300 bg-white px-3 py-2 aria-invalid:border-red-600" {...props} />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
});

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  const tones = { info: 'bg-stone-100 text-stone-800', error: 'bg-red-50 text-red-800', success: 'bg-emerald-50 text-emerald-900' };
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded px-4 py-3 ${tones[tone]}`}>
      {children}
    </p>
  );
}

export function Empty({ title, art = 'thieu-nhi', children }: { title: string; art?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <Motif category={art} seed={title} className="mb-6 h-44 w-44 rounded-full" />
      <p className="font-display text-3xl leading-none">{title}</p>
      {children && <div className="mt-3 text-stone-600">{children}</div>}
    </div>
  );
}

const STATUS_TONES: Record<string, string> = {
  pending: 'bg-hoe text-ink',
  paid: 'bg-[#cfe0da] text-ink',
  packing: 'bg-[#cfe0da] text-ink',
  shipped: 'bg-brand text-white',
  delivered: 'bg-la text-white',
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-3.5 py-1 font-display text-lg leading-none whitespace-nowrap ${STATUS_TONES[status] ?? 'bg-stone-200 text-stone-800'}`}>{(STATUS_LABELS as Record<string, string>)[status] ?? status}</span>;
}

export function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span role="img" aria-label={label ?? `${value} trên 5 sao`} className="tracking-tight text-hoe">
      {'★'.repeat(Math.round(value))}
      <span className="text-stone-300">{'★'.repeat(5 - Math.round(value))}</span>
    </span>
  );
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange(page: number): void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Phân trang" className="mt-8 flex items-center justify-center gap-4">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Trang trước
      </Button>
      <span className="tabular-nums">
        {page} / {pages}
      </span>
      <Button variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Trang sau
      </Button>
    </nav>
  );
}
