import { redirect } from 'next/navigation'
import { getStaffProfile } from '@/app/actions/auth'
import { AdminSidebar } from './components/sidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // For demo purposes, always allow access
  const profile = await getStaffProfile()

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar profile={profile!} />
      <main className="lg:pl-64">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
