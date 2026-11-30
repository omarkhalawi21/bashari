import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

/** Small, deliberately plain building blocks for the admin screens. */

export function Label({ ar, en, children, hint }: { ar: string; en: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline gap-2">
        <span className="ar text-[15px] font-[800]">{ar}</span>
        <span className="en-text text-[12px] font-semibold uppercase tracking-wider text-ink/50">{en}</span>
      </span>
      {children}
      {hint && <span className="en-text mt-1 block text-[12px] text-ink/50">{hint}</span>}
    </label>
  )
}

const field =
  'w-full min-h-[52px] rounded-[14px] border-2 border-ink/12 bg-white px-4 text-[17px] outline-none transition focus:border-maroon'

export function TextInput({ lang, className = '', ...rest }: InputHTMLAttributes<HTMLInputElement> & { lang: 'ar' | 'en' }) {
  return <input dir={lang === 'ar' ? 'rtl' : 'ltr'} className={`${field} ${lang === 'ar' ? 'ar' : 'en-text'} ${className}`} {...rest} />
}

export function TextArea({ lang, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { lang: 'ar' | 'en' }) {
  return (
    <textarea
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      rows={3}
      className={`${field} py-3 leading-relaxed ${lang === 'ar' ? 'ar' : 'en-text'}`}
      {...rest}
    />
  )
}

type Tone = 'primary' | 'ghost' | 'danger' | 'dark'
const tones: Record<Tone, string> = {
  primary: 'bg-maroon text-paper shadow-[0_4px_0_#6d1b22] active:translate-y-[2px] active:shadow-[0_2px_0_#6d1b22]',
  dark: 'bg-ink text-paper shadow-[0_4px_0_#000] active:translate-y-[2px] active:shadow-[0_2px_0_#000]',
  ghost: 'border-2 border-ink/15 bg-white text-ink active:bg-ink/5',
  danger: 'border-2 border-red/40 bg-white text-red active:bg-red/5',
}

export function Button({ tone = 'ghost', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full px-6 text-[16px] font-bold transition disabled:opacity-40 ${tones[tone]} ${className}`}
      {...rest}
    />
  )
}

export function Bi({ ar, en }: { ar: string; en: string }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className="ar">{ar}</span>
      <span className="en-text text-[0.8em] font-semibold opacity-70">{en}</span>
    </span>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: ReactNode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex min-h-[56px] items-center gap-3 text-start"
    >
      <span className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? 'bg-maroon' : 'bg-ink/20'}`}>
        <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${on ? 'start-7' : 'start-1'}`} />
      </span>
      <span className="flex flex-col leading-tight">{label}</span>
    </button>
  )
}
