import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'

export function NotFoundPage() {
  return (
    <AppShell centered>
      <section className="not-found-panel">
        <p className="eyebrow">404</p>
        <h1>Bu sahifa topilmadi.</h1>
        <p>
          Ushbu manzil mavjud o'yin yo'nalishlariga mos kelmadi. Markazga qaytib, mavjud
          o'yinlardan birini ishga tushiring.
        </p>
        <Link className="hub-primary-button" to="/">
          Bosh sahifaga qaytish
        </Link>
      </section>
    </AppShell>
  )
}
