import { useCallback, useEffect, useState } from 'react'
import { isLocalOnly, menuAdmin, menuSource } from '../data'
import type { MenuData } from '../data/types'
import { Bi, Button, Label, TextInput } from './ui'
import { DrinksPanel } from './DrinksPanel'
import { CategoriesPanel } from './CategoriesPanel'

/**
 * /admin — owner-only screen for managing the menu.
 * Auth is Supabase email + password; database policies only allow writes from
 * accounts listed in the `admins` table (see supabase/schema.sql).
 */
export default function AdminApp() {
  const [session, setSession] = useState<{ email: string } | null | undefined>(undefined)

  useEffect(() => {
    document.documentElement.dir = 'rtl'
    void menuAdmin.getSession().then(setSession)
  }, [])

  if (session === undefined) return <div className="paper-grain h-full" />
  if (!session) return <Login onDone={() => void menuAdmin.getSession().then(setSession)} />
  return <Dashboard email={session.email} onSignOut={async () => { await menuAdmin.signOut(); setSession(null) }} />
}

function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await menuAdmin.signIn(email.trim(), password)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="paper-grain flex h-full items-center justify-center overflow-auto p-6">
      <form onSubmit={submit} className="w-full max-w-[420px] rounded-[28px] bg-white p-8 shadow-[0_10px_0_#e6e3cf]">
        <div className="mb-6 flex justify-center">
          <span className="ar text-[52px] font-bold leading-none text-maroon">حصاد</span>
        </div>
        <h1 className="mb-6 text-center text-[22px] font-[800]">
          <span className="ar">إدارة المنيو</span> <span className="en-text text-[15px] text-ink/60">Menu admin</span>
        </h1>
        {isLocalOnly && <LocalNotice />}
        <div className="space-y-4">
          <Label ar="البريد الإلكتروني" en="Email">
            <TextInput lang="en" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required={!isLocalOnly} />
          </Label>
          <Label ar="كلمة المرور" en="Password">
            <TextInput lang="en" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required={!isLocalOnly} />
          </Label>
        </div>
        {error && <p className="en-text mt-4 rounded-xl bg-red/10 p-3 text-[14px] text-red" dir="ltr">{error}</p>}
        <Button tone="primary" type="submit" disabled={busy} className="mt-6 w-full">
          <Bi ar="دخول" en="Sign in" />
        </Button>
      </form>
    </div>
  )
}

export function LocalNotice() {
  return (
    <p className="mb-5 rounded-2xl bg-copper/15 p-4 text-[14px] leading-relaxed text-ink">
      <span className="ar block font-bold">وضع المعاينة: التعديلات تُحفظ على هذا الجهاز فقط.</span>
      <span className="en-text block text-ink/70">
        Preview mode — no backend is configured, so changes stay on this device and won't reach the branch iPads.
      </span>
    </p>
  )
}

function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [tab, setTab] = useState<'drinks' | 'categories'>('drinks')
  const [menu, setMenu] = useState<MenuData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    try {
      setMenu(await menuSource.load())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [])

  useEffect(() => {
    void reload()
    return menuSource.subscribe(() => void reload())
  }, [reload])

  return (
    <div className="paper-grain flex h-full flex-col">
      <header className="flex items-center gap-4 border-b-2 border-line bg-paper px-6 py-3">
        <span className="ar text-[30px] font-[900] text-maroon">حصاد</span>
        <span className="en-display text-[12px] text-ink/50">Menu admin</span>
        <nav className="ms-6 flex gap-2">
          {(['drinks', 'categories'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`min-h-[52px] rounded-full px-5 text-[16px] font-bold transition ${tab === t ? 'bg-ink text-paper' : 'text-ink/70 hover:bg-ink/5'}`}
            >
              {t === 'drinks' ? <Bi ar="المشروبات" en="Drinks" /> : <Bi ar="الأقسام" en="Categories" />}
            </button>
          ))}
        </nav>
        <span className="flex-1" />
        <a href="/" target="_blank" rel="noreferrer" className="min-h-[52px] content-center rounded-full px-4 text-[15px] font-bold text-maroon">
          <Bi ar="فتح المنيو ↗" en="Open menu" />
        </a>
        <span className="en-text hidden text-[13px] text-ink/50 lg:inline" dir="ltr">{email}</span>
        <Button onClick={onSignOut} className="min-h-[48px] px-4 text-[14px]">
          <Bi ar="خروج" en="Sign out" />
        </Button>
      </header>

      {isLocalOnly && (
        <div className="px-6 pt-4">
          <LocalNotice />
        </div>
      )}
      {error && (
        <p className="en-text mx-6 mt-4 rounded-xl bg-red/10 p-3 text-[14px] text-red" dir="ltr">
          {error}
        </p>
      )}

      <div className="min-h-0 flex-1">
        {menu &&
          (tab === 'drinks' ? (
            <DrinksPanel menu={menu} reload={reload} />
          ) : (
            <CategoriesPanel menu={menu} reload={reload} />
          ))}
      </div>
    </div>
  )
}
