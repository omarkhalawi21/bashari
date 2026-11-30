/// <reference types="vite/client" />

declare const __HAS_LOGO__: boolean

declare module 'virtual:brand-fonts.css'

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
}
