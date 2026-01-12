'use client'

import { useState, useEffect } from 'react'
import { getOwners, createOwner, createDog } from '@/app/actions/customers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import { Users, Search, Plus, Dog, Mail, Phone, ChevronRight } from 'lucide-react'
import {Link} from '@/i18n/routing'
import {useTranslations} from 'next-intl'
import type { Owner, Dog as DogType } from '@/types/database'

type OwnerWithDogs = Owner & { dogs: DogType[] }

export default function CustomersPage() {
  const t = useTranslations('customers')
  const [owners, setOwners] = useState<OwnerWithDogs[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showOwnerModal, setShowOwnerModal] = useState(false)
  const [showDogModal, setShowDogModal] = useState(false)
  const [selectedOwnerId, setSelectedOwnerId] = useState<string | null>(null)

  useEffect(() => {
    loadOwners()
  }, [])

  async function loadOwners() {
    setLoading(true)
    const data = await getOwners()
    setOwners(data as OwnerWithDogs[])
    setLoading(false)
  }

  const filteredOwners = owners.filter(owner => {
    if (!search) return true
    const searchLower = search.toLowerCase()
    return (
      owner.first_name.toLowerCase().includes(searchLower) ||
      owner.last_name.toLowerCase().includes(searchLower) ||
      owner.email.toLowerCase().includes(searchLower) ||
      owner.dogs.some(d => d.name.toLowerCase().includes(searchLower))
    )
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
            {t('title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('subtitle')}</p>
        </div>
        <Button onClick={() => setShowOwnerModal(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {t('addCustomer')}
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50 focus:border-primary placeholder-gray-600"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customers List */}
      <div className="space-y-4">
        {loading ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">Loading...</CardContent>
          </Card>
        ) : filteredOwners.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              {search ? 'No customers found matching your search' : 'No customers yet'}
            </CardContent>
          </Card>
        ) : (
          filteredOwners.map(owner => (
            <Card key={owner.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                      <Users className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {owner.first_name} {owner.last_name}
                      </h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {owner.email}
                        </span>
                        {owner.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {owner.phone}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedOwnerId(owner.id)
                      setShowDogModal(true)
                    }}
                    className="gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    {t('addDog')}
                  </Button>
                </div>

                {/* Dogs */}
                {owner.dogs.filter(d => d.is_active).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                      <Dog className="w-4 h-4" />
                      {t('dogs', { count: owner.dogs.filter(d => d.is_active).length })}
                    </h4>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {owner.dogs.filter(d => d.is_active).map(dog => (
                        <div
                          key={dog.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
                        >
                          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                            <Dog className="w-5 h-5 text-amber-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{dog.name}</p>
                            <p className="text-sm text-gray-500 truncate">
                              {dog.breed || 'Unknown breed'}
                              {dog.weight_kg && ` • ${dog.weight_kg}kg`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Add Owner Modal */}
      <AddOwnerModal
        isOpen={showOwnerModal}
        onClose={() => setShowOwnerModal(false)}
        onSuccess={() => {
          setShowOwnerModal(false)
          loadOwners()
        }}
      />

      {/* Add Dog Modal */}
      <AddDogModal
        isOpen={showDogModal}
        onClose={() => setShowDogModal(false)}
        ownerId={selectedOwnerId || ''}
        onSuccess={() => {
          setShowDogModal(false)
          loadOwners()
        }}
      />
    </div>
  )
}

function AddOwnerModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const t = useTranslations('customers')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await createOwner(formData)

    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      setFormData({ firstName: '', lastName: '', email: '', phone: '' })
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('addCustomerModal')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="First Name"
            value={formData.firstName}
            onChange={(e) => setFormData(p => ({ ...p, firstName: e.target.value }))}
            required
          />
          <Input
            label="Last Name"
            value={formData.lastName}
            onChange={(e) => setFormData(p => ({ ...p, lastName: e.target.value }))}
            required
          />
        </div>
        <Input
          type="email"
          label="Email"
          value={formData.email}
          onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
          required
        />
        <Input
          type="tel"
          label="Phone (Optional)"
          value={formData.phone}
          onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
          <Button type="submit" isLoading={loading}>
            {t('addCustomerBtn')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function AddDogModal({
  isOpen,
  onClose,
  ownerId,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  ownerId: string
  onSuccess: () => void
}) {
  const t = useTranslations('customers')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    breed: '',
    weightKg: '',
    sex: '',
    isNeutered: false,
    vaccinationsUpToDate: false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await createDog({
      ownerId,
      name: formData.name,
      breed: formData.breed || undefined,
      weightKg: formData.weightKg && formData.weightKg.trim() ? parseFloat(formData.weightKg) : undefined,
      sex: formData.sex as 'male' | 'female' | undefined,
      isNeutered: formData.isNeutered,
      vaccinationsUpToDate: formData.vaccinationsUpToDate,
    })

    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      setFormData({ name: '', breed: '', weightKg: '', sex: '', isNeutered: false, vaccinationsUpToDate: false })
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('addDogModal')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>
        )}
        <Input
          label={t('dogName')}
          value={formData.name}
          onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label={t('breedOptional')}
            value={formData.breed}
            onChange={(e) => setFormData(p => ({ ...p, breed: e.target.value }))}
          />
          <Input
            type="number"
            label={t('weightKg')}
            value={formData.weightKg}
            onChange={(e) => setFormData(p => ({ ...p, weightKg: e.target.value }))}
            step="0.1"
            min="0.1"
            max="200"
          />
        </div>
        <Select
          label={t('sexOptional')}
          value={formData.sex}
          onChange={(e) => setFormData(p => ({ ...p, sex: e.target.value }))}
          options={[
            { value: 'male', label: t('male') },
            { value: 'female', label: t('female') },
          ]}
          placeholder={t('select')}
        />
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isNeutered}
              onChange={(e) => setFormData(p => ({ ...p, isNeutered: e.target.checked }))}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">{t('spayedNeutered')}</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.vaccinationsUpToDate}
              onChange={(e) => setFormData(p => ({ ...p, vaccinationsUpToDate: e.target.checked }))}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-700">{t('vaccinationsUpToDate')}</span>
          </label>
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={loading}>
            Thêm chó
          </Button>
        </div>
      </form>
    </Modal>
  )
}
