'use client'

import { useState, useEffect } from 'react'
import { createHotelWithStaff, getAllHotels, isSuperAdmin } from '@/app/actions/super-admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'
import { Building, Plus, CheckCircle, AlertCircle } from 'lucide-react'
import {useTranslations} from 'next-intl'

export default function SuperAdminPage() {
  const t = useTranslations('admin')
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [hotels, setHotels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [hotelForm, setHotelForm] = useState({
    name: '',
    slug: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: 'Vietnam',
    postal_code: '',
    timezone: 'Asia/Ho_Chi_Minh',
  })

  const [staffForm, setStaffForm] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'employee' as 'admin' | 'manager' | 'employee',
  })

  useEffect(() => {
    checkAdmin()
  }, [])

  async function checkAdmin() {
    const admin = await isSuperAdmin()
    setIsAdmin(admin)
    if (admin) {
      loadHotels()
    } else {
      setLoading(false)
    }
  }

  async function loadHotels() {
    const result = await getAllHotels()
    if (!('error' in result)) {
      setHotels(result.hotels || [])
    }
    setLoading(false)
  }

  async function handleCreateHotel() {
    setCreating(true)
    setError(null)
    setSuccess(false)

    const result = await createHotelWithStaff(hotelForm, staffForm)
    
    if ('error' in result) {
      setError(result.error)
    } else {
      setSuccess(true)
      setShowCreateModal(false)
      setHotelForm({
        name: '',
        slug: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        country: 'Vietnam',
        postal_code: '',
        timezone: 'Asia/Ho_Chi_Minh',
      })
      setStaffForm({
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        role: 'employee',
      })
      loadHotels()
    }
    setCreating(false)
  }

  if (loading) {
    return <div className="text-center py-12">{t('loading')}</div>
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
              <h2 className="text-xl font-semibold">{t('accessDenied')}</h2>
              <p className="text-gray-600">{t('accessDeniedDesc')}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{t('title')}</h1>
            <p className="text-gray-600 mt-1">{t('subtitle')}</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            {t('createHotel')}
          </Button>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-800">{t('createHotelSuccess')}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {hotels.map((hotel) => (
            <Card key={hotel.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  {hotel.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-gray-600">Slug: {hotel.slug}</p>
                <p className="text-sm text-gray-600">Email: {hotel.email}</p>
                {hotel.city && <p className="text-sm text-gray-600">{t('city', { city: hotel.city })}</p>}
                <Badge variant={hotel.is_active ? 'success' : 'error'}>
                  {hotel.is_active ? t('active') : t('inactive')}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Create Hotel Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title={t('createHotelModal')}
        >
          <div className="space-y-4 max-h-[80vh] overflow-y-auto">
            <h3 className="font-semibold">Thông tin khách sạn</h3>
            <Input
              label="Tên khách sạn *"
              value={hotelForm.name}
              onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })}
              required
            />
            <Input
              label="Slug (URL) *"
              value={hotelForm.slug}
              onChange={(e) => setHotelForm({ ...hotelForm, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
              placeholder="vd: khach-san-cho-abc"
              required
            />
            <Input
              label="Email *"
              type="email"
              value={hotelForm.email}
              onChange={(e) => setHotelForm({ ...hotelForm, email: e.target.value })}
              required
            />
            <Input
              label="Số điện thoại"
              value={hotelForm.phone}
              onChange={(e) => setHotelForm({ ...hotelForm, phone: e.target.value })}
            />
            <Input
              label="Địa chỉ"
              value={hotelForm.address}
              onChange={(e) => setHotelForm({ ...hotelForm, address: e.target.value })}
            />
            <Input
              label="Thành phố"
              value={hotelForm.city}
              onChange={(e) => setHotelForm({ ...hotelForm, city: e.target.value })}
            />
            <Input
              label="Tỉnh/Thành"
              value={hotelForm.state}
              onChange={(e) => setHotelForm({ ...hotelForm, state: e.target.value })}
            />

            <h3 className="font-semibold mt-6">Tài khoản nhân viên ban đầu</h3>
            <Input
              label="Email nhân viên *"
              type="email"
              value={staffForm.email}
              onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
              required
            />
            <Input
              label="Mật khẩu *"
              type="password"
              value={staffForm.password}
              onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
              required
            />
            <Input
              label="Tên *"
              value={staffForm.first_name}
              onChange={(e) => setStaffForm({ ...staffForm, first_name: e.target.value })}
              required
            />
            <Input
              label="Họ *"
              value={staffForm.last_name}
              onChange={(e) => setStaffForm({ ...staffForm, last_name: e.target.value })}
              required
            />
            <Select
              label="Vai trò *"
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value as any })}
              options={[
                { value: 'admin', label: 'Quản trị viên' },
                { value: 'manager', label: 'Quản lý' },
                { value: 'employee', label: 'Nhân viên' },
              ]}
            />

            <div className="flex gap-2 justify-end pt-4">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Hủy
              </Button>
              <Button onClick={handleCreateHotel} disabled={creating}>
                {creating ? 'Đang tạo...' : 'Tạo'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  )
}
