import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import 'virtual:brand-fonts.css'
import './styles/index.css'
import { MenuProvider } from './data/useMenu'
import { MenuScreen } from './menu/MenuScreen'
import { enableKioskMode } from './lib/kiosk'

const AdminApp = lazy(() => import('./admin/AdminApp'))

const isAdmin = location.pathname.replace(/\/+$/, '').startsWith('/admin')

if (!isAdmin) enableKioskMode()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* "user" = follow the iPad's Reduce Motion setting everywhere. */}
    <MotionConfig reducedMotion="user">
      {isAdmin ? (
        <Suspense fallback={null}>
          <AdminApp />
        </Suspense>
      ) : (
        <MenuProvider>
          <MenuScreen />
        </MenuProvider>
      )}
    </MotionConfig>
  </StrictMode>,
)
