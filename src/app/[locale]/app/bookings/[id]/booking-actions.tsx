'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateBookingStatus, deleteBooking } from '@/app/actions/bookings'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Modal } from '@/components/ui/modal'
import { Settings, Trash2, CheckCircle, XCircle, LogIn, LogOut } from 'lucide-react'

interface BookingActionsProps {
  bookingId: string
  currentStatus: string
}

export function BookingActions({ bookingId, currentStatus }: BookingActionsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const handleStatusChange = async (newStatus: string) => {
    setLoading(true)
    await updateBookingStatus(bookingId, newStatus)
    setLoading(false)
    router.refresh()
  }

  const handleDelete = async () => {
    setLoading(true)
    const result = await deleteBooking(bookingId)
    setLoading(false)
    
    if (result.success) {
      router.push('/app/bookings')
    }
  }

  const getAvailableActions = () => {
    const actions: { label: string; status: string; icon: React.ReactNode; variant: 'default' | 'secondary' | 'outline' }[] = []

    switch (currentStatus) {
      case 'pending':
        actions.push(
          { label: 'Confirm', status: 'confirmed', icon: <CheckCircle className="w-4 h-4" />, variant: 'default' },
          { label: 'Cancel', status: 'cancelled', icon: <XCircle className="w-4 h-4" />, variant: 'outline' }
        )
        break
      case 'confirmed':
        actions.push(
          { label: 'Check In', status: 'checked_in', icon: <LogIn className="w-4 h-4" />, variant: 'default' },
          { label: 'Cancel', status: 'cancelled', icon: <XCircle className="w-4 h-4" />, variant: 'outline' }
        )
        break
      case 'checked_in':
        actions.push(
          { label: 'Check Out', status: 'checked_out', icon: <LogOut className="w-4 h-4" />, variant: 'default' }
        )
        break
      case 'cancelled':
      case 'checked_out':
        actions.push(
          { label: 'Reopen', status: 'pending', icon: <CheckCircle className="w-4 h-4" />, variant: 'outline' }
        )
        break
    }

    return actions
  }

  const availableActions = getAvailableActions()

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-gray-400" />
            Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {availableActions.map((action) => (
            <Button
              key={action.status}
              onClick={() => handleStatusChange(action.status)}
              variant={action.variant}
              isLoading={loading}
              className="w-full gap-2"
            >
              {action.icon}
              {action.label}
            </Button>
          ))}

          <div className="border-t pt-3 mt-3">
            <Button
              onClick={() => setShowDeleteModal(true)}
              variant="destructive"
              className="w-full gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete Booking
            </Button>
          </div>
        </CardContent>
      </Card>

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Booking">
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this booking? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} isLoading={loading}>
            Delete
          </Button>
        </div>
      </Modal>
    </>
  )
}
