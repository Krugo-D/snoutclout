'use client'

import { useState, useEffect } from 'react'
import { getTodayOverview, checkInDog, checkOutDog } from '@/app/actions/checkin'
import { getPricingBrackets, getKennels, getHotelSettings } from '@/app/actions/admin'
import { getTodayTasks, updateTaskStatus, createTask } from '@/app/actions/tasks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Calendar, Clock, User, Phone, CheckCircle, XCircle, Plus, ListTodo } from 'lucide-react'
import { format } from 'date-fns'
import {useTranslations} from 'next-intl'

type Overview = {
  arrivals: any[]
  departures: any[]
  checkedIn: any[]
}

type PricingBracket = {
  id: string
  name: string
  min_weight_kg: number
  max_weight_kg: number | null
  daily_rate: number
}

type Kennel = {
  id: string
  name: string
  size: string
  max_weight_kg: number | null
  daily_rate: number | null
}

type Task = {
  id: string
  title: string
  description: string | null
  status: string
  due_time: string | null
  dog?: { name: string }
  assigned_staff?: { first_name: string; last_name: string }
}

export default function CheckInPage() {
  const t = useTranslations('checkin')
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks'>('overview')
  const [overview, setOverview] = useState<Overview | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [pricingBrackets, setPricingBrackets] = useState<PricingBracket[]>([])
  const [kennels, setKennels] = useState<Kennel[]>([])
  const [loading, setLoading] = useState(true)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    task_type: '',
    frequency: 'once' as const,
    due_date: '',
    due_time: '',
  })
  const [showCheckInModal, setShowCheckInModal] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<any>(null)
  const [checkInForm, setCheckInForm] = useState({
    pricingBracketId: '',
    kennelId: '',
  })
  const [hotelSettings, setHotelSettings] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const [overviewData, tasksData, bracketsData, kennelsData, settingsData] = await Promise.all([
      getTodayOverview(),
      getTodayTasks(),
      getPricingBrackets(),
      getKennels(),
      getHotelSettings(),
    ])

    if (!('error' in overviewData)) {
      setOverview(overviewData)
    }
    if (!('error' in tasksData)) {
      setTasks(tasksData.tasks || [])
    }
    if (!('error' in bracketsData)) {
      setPricingBrackets(bracketsData)
    }
    if (!('error' in kennelsData)) {
      setKennels(kennelsData)
    }
    if (settingsData && !('error' in settingsData)) {
      setHotelSettings(settingsData)
    }
    setLoading(false)
  }

  async function handleCheckIn(bookingId: string) {
    const booking = overview?.arrivals.find((b: any) => b.id === bookingId)
    if (booking) {
      setSelectedBooking(booking)
      // Pre-populate form with existing booking data, or empty for walk-ins
      setCheckInForm({
        pricingBracketId: booking.pricing_bracket_id || '',
        kennelId: booking.kennel_id || ''
      })
      setShowCheckInModal(true)
    }
  }

  async function handleCheckInSubmit() {
    if (!selectedBooking) return

    // Use form values if provided, otherwise use pre-selected booking values
    let pricingBracketId = checkInForm.pricingBracketId || selectedBooking.pricing_bracket_id || ''
    const kennelId = checkInForm.kennelId || selectedBooking.kennel_id || ''

    // For kennel-based pricing, we don't need a pricing bracket
    if (hotelSettings?.pricing_model === 'kennel_based') {
      pricingBracketId = 'kennel_based' // Special marker for kennel-based pricing
    }

    // Validate that we have required fields
    if (!kennelId || (hotelSettings?.pricing_model === 'weight_based' && !pricingBracketId)) {
      alert('Please select all required fields')
      return
    }

    const result = await checkInDog(selectedBooking.id, pricingBracketId, kennelId)
    if (!('error' in result)) {
      setShowCheckInModal(false)
      setSelectedBooking(null)
      loadData()
    } else {
      alert(result.error)
    }
  }

  async function handleCheckOut(bookingId: string) {
    const result = await checkOutDog(bookingId)
    if (!('error' in result)) {
      loadData()
    }
  }

  async function handleTaskStatusChange(taskId: string, status: 'completed' | 'skipped') {
    const result = await updateTaskStatus(taskId, status)
    if (!('error' in result)) {
      loadData()
    }
  }

  async function handleCreateTask() {
    const result = await createTask(newTask)
    if (!('error' in result)) {
      setShowTaskModal(false)
      setNewTask({ title: '', description: '', task_type: '', frequency: 'once', due_date: '', due_time: '' })
      loadData()
    }
  }

  if (loading) {
    return <div className="text-center py-12">{t('loading')}</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">{t('title')}</h1>
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'overview' ? 'default' : 'outline'}
            onClick={() => setActiveTab('overview')}
          >
            {t('overview')}
          </Button>
          <Button
            variant={activeTab === 'tasks' ? 'default' : 'outline'}
            onClick={() => setActiveTab('tasks')}
          >
            <ListTodo className="w-4 h-4 mr-2" />
            {t('tasks')}
          </Button>
        </div>
      </div>

      {activeTab === 'overview' && overview && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Arrivals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {t('arrivals', { count: overview.arrivals.length })}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {overview.arrivals.length === 0 ? (
                <p className="text-gray-500 text-sm">{t('noArrivals')}</p>
              ) : (
                overview.arrivals.map((booking: any) => (
                  <div key={booking.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{booking.dog?.name}</h3>
                        <p className="text-sm text-gray-700">{booking.dog?.breed}</p>
                      </div>
                      <Badge variant="info">{t('arrivalBadge')}</Badge>
                    </div>
                    <div className="text-sm space-y-1">
                      <p className="flex items-center gap-2 text-gray-800">
                        <User className="w-4 h-4" />
                        {booking.owner?.first_name} {booking.owner?.last_name}
                      </p>
                      {booking.owner?.phone && (
                        <p className="flex items-center gap-2 text-gray-800">
                          <Phone className="w-4 h-4" />
                          {booking.owner.phone}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => handleCheckIn(booking.id)}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Check-in
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Departures */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {t('departures', { count: overview.departures.length })}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {overview.departures.length === 0 ? (
                <p className="text-gray-500 text-sm">{t('noDepartures')}</p>
              ) : (
                overview.departures.map((booking: any) => (
                  <div key={booking.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{booking.dog?.name}</h3>
                        <p className="text-sm text-gray-700">{booking.dog?.breed}</p>
                      </div>
                      <Badge variant="warning">{t('departureBadge')}</Badge>
                    </div>
                    <div className="text-sm space-y-1">
                      <p className="flex items-center gap-2 text-gray-800">
                        <User className="w-4 h-4" />
                        {booking.owner?.first_name} {booking.owner?.last_name}
                      </p>
                      {booking.owner?.phone && (
                        <p className="flex items-center gap-2 text-gray-800">
                          <Phone className="w-4 h-4" />
                          {booking.owner.phone}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => handleCheckOut(booking.id)}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Check-out
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Checked In */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                {t('currentlyStayed', { count: overview.checkedIn.length })}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {overview.checkedIn.length === 0 ? (
                <p className="text-gray-500 text-sm">{t('noStayed')}</p>
              ) : (
                overview.checkedIn.map((booking: any) => (
                  <div key={booking.id} className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{booking.dog?.name}</h3>
                        <p className="text-sm text-gray-700">{booking.dog?.breed}</p>
                        {booking.kennel && (
                          <p className="text-xs text-gray-600">{t('room', { room: booking.kennel.name })}</p>
                        )}
                      </div>
                      <Badge>{t('stayedBadge')}</Badge>
                    </div>
                    {booking.dog?.special_needs && (
                      <p className="text-xs text-amber-600">⚠️ {booking.dog.special_needs}</p>
                    )}
                    {booking.dog?.medications && (
                      <p className="text-xs text-blue-600">💊 {booking.dog.medications}</p>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'tasks' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{t('tasksToday')}</CardTitle>
              <Button onClick={() => setShowTaskModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                {t('createTask')}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="text-gray-500 text-center py-8">{t('noTasks')}</p>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="border rounded-lg p-4 flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">{task.title}</h3>
                        <Badge variant={task.status === 'completed' ? 'success' : 'warning'}>
                          {task.status === 'completed' ? t('completed') : task.status === 'in_progress' ? t('inProgress') : t('pending')}
                        </Badge>
                      </div>
                      {task.description && (
                        <p className="text-sm text-gray-700 mt-1">{task.description}</p>
                      )}
                      {task.dog && (
                        <p className="text-xs text-gray-600 mt-1">Cho: {task.dog.name}</p>
                      )}
                      {task.due_time && (
                        <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {task.due_time}
                        </p>
                      )}
                    </div>
                    {task.status !== 'completed' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleTaskStatusChange(task.id, 'completed')}
                        >
                          {t('markComplete')}
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Check-in Modal */}
      <Modal
        isOpen={showCheckInModal}
        onClose={() => setShowCheckInModal(false)}
        title={t('checkInModalTitle')}
      >
        {selectedBooking && (
          <div className="space-y-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">{selectedBooking.dog?.name}</h3>
              <p className="text-sm text-gray-600">{selectedBooking.dog?.breed}</p>
              {selectedBooking.dog?.weight_kg && (
                <p className="text-sm text-gray-500">Weight: {selectedBooking.dog.weight_kg}kg</p>
              )}
            </div>

            <div className="space-y-6">
              {hotelSettings?.pricing_model === 'weight_based' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      {selectedBooking?.pricing_bracket_id
                        ? `${t('weightCategory')} (${t('preSelected')})`
                        : t('selectWeightCategory')} *
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {pricingBrackets.map((bracket) => (
                        <button
                          key={bracket.id}
                          type="button"
                          onClick={() => setCheckInForm(prev => ({ ...prev, pricingBracketId: bracket.id }))}
                          className={`p-4 border-2 rounded-lg text-left transition-all ${
                            checkInForm.pricingBracketId === bracket.id
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        >
                          <div className="font-medium">{bracket.name}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {bracket.min_weight_kg}kg - {bracket.max_weight_kg || '∞'}kg • ${bracket.daily_rate}/night
                          </div>
                        </button>
                      ))}
                    </div>
                    {selectedBooking?.pricing_bracket_id && (
                      <p className="text-sm text-gray-500 mt-2">{t('canChangeIfNeeded')}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      {selectedBooking?.kennel_id
                        ? `${t('kennel')} (${t('preSelected')})`
                        : t('selectKennel')} *
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {kennels.map((kennel) => (
                        <button
                          key={kennel.id}
                          type="button"
                          onClick={() => setCheckInForm(prev => ({ ...prev, kennelId: kennel.id }))}
                          className={`p-4 border-2 rounded-lg text-left transition-all ${
                            checkInForm.kennelId === kennel.id
                              ? 'border-primary bg-primary/5 text-primary'
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        >
                          <div className="font-medium">{kennel.name}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {kennel.size}{kennel.max_weight_kg ? ` • Max ${kennel.max_weight_kg}kg` : ''}
                          </div>
                        </button>
                      ))}
                    </div>
                    {selectedBooking?.kennel_id && (
                      <p className="text-sm text-gray-500 mt-2">{t('canChangeIfNeeded')}</p>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    {selectedBooking?.kennel_id
                      ? `${t('kennel')} (${t('preSelected')})`
                      : t('selectKennel')} *
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {kennels.map((kennel) => (
                      <button
                        key={kennel.id}
                        type="button"
                        onClick={() => {
                          const kennelId = kennel.id
                          const selectedKennel = kennels.find(k => k.id === kennelId)
                          setCheckInForm(prev => ({
                            ...prev,
                            kennelId: kennelId,
                            pricingBracketId: selectedKennel?.daily_rate ? 'kennel_based' : '' // Use kennel rate
                          }))
                        }}
                        className={`p-4 border-2 rounded-lg text-left transition-all ${
                          checkInForm.kennelId === kennel.id
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium">{kennel.name}</div>
                        <div className="text-sm text-gray-600 mt-1">
                          {kennel.size}{kennel.max_weight_kg ? ` • Max ${kennel.max_weight_kg}kg` : ''}
                          {kennel.daily_rate ? ` • $${kennel.daily_rate}/night` : ''}
                        </div>
                      </button>
                    ))}
                  </div>
                  {selectedBooking?.kennel_id && (
                    <p className="text-sm text-gray-500 mt-2">{t('canChangeIfNeeded')}</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCheckInModal(false)}>
                {t('cancel')}
              </Button>
              <Button
                onClick={handleCheckInSubmit}
                disabled={
                  (!selectedBooking?.kennel_id && !checkInForm.kennelId) ||
                  (hotelSettings?.pricing_model === 'weight_based' && !selectedBooking?.pricing_bracket_id && !checkInForm.pricingBracketId)
                }
              >
                {t('confirmCheckIn')}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Task Modal */}
      <Modal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        title={t('createTaskModal')}
      >
        <div className="space-y-4">
          <Input
            label={t('taskTitle')}
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            required
          />
          <Input
            label={t('taskDescription')}
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
          />
          <Input
            label={t('taskType')}
            value={newTask.task_type}
            onChange={(e) => setNewTask({ ...newTask, task_type: e.target.value })}
            placeholder={t('taskTypePlaceholder')}
          />
          <Select
            label={t('frequency')}
            value={newTask.frequency}
            onChange={(e) => setNewTask({ ...newTask, frequency: e.target.value as any })}
            options={[
              { value: 'once', label: t('once') },
              { value: 'daily', label: t('daily') },
              { value: 'weekly', label: t('weekly') },
              { value: 'custom', label: t('custom') },
            ]}
          />
          <Input
            label={t('dueDate')}
            type="date"
            value={newTask.due_date}
            onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
          />
          <Input
            label={t('dueTime')}
            type="time"
            value={newTask.due_time}
            onChange={(e) => setNewTask({ ...newTask, due_time: e.target.value })}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowTaskModal(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleCreateTask}>
              {t('create')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
