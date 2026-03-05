/**
 * app/page.tsx
 *
 * Root route — redirect to /login.
 * The middleware handles redirecting logged-in users to /dashboard.
 */

import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/login')
}
