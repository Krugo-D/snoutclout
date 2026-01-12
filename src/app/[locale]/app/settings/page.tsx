'use client'

import { useState, useEffect } from 'react'
import { getTenantSettings, updateTenantSettings, getKennels, createKennel, updateKennel, deleteKennel, getPricingBrackets, createPricingBracket, updatePricingBracket, deletePricingBracket, getAddons, createAddon, getHotelSettings, updateHotelSettings } from '@/app/actions/admin'
import { formatCurrency } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import { Settings, Building, DollarSign, Home, Plus, Check, AlertCircle, Package, ToggleLeft, ToggleRight, Edit, Trash2 } from 'lucide-react'
import type { Tenant, Kennel, PricingBracket, Addon, HotelSettings } from '@/types/database'

export default function SettingsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [hotelSettings, setHotelSettings] = useState<HotelSettings | null>(null)
  const [kennels, setKennels] = useState<Kennel[]>([])
  const [brackets, setBrackets] = useState<PricingBracket[]>([])
  const [addons, setAddons] = useState<Addon[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [showKennelModal, setShowKennelModal] = useState(false)
  const [showBracketModal, setShowBracketModal] = useState(false)
  const [showAddonModal, setShowAddonModal] = useState(false)
  const [editingKennel, setEditingKennel] = useState<Kennel | null>(null)
  const [editingBracket, setEditingBracket] = useState<PricingBracket | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const [tenantData, hotelSettingsData, kennelsData, bracketsData, addonsData] = await Promise.all([
      getTenantSettings(),
      getHotelSettings(),
      getKennels(),
      getPricingBrackets(),
      getAddons(),
    ])
    setTenant(tenantData)
    setHotelSettings(hotelSettingsData)
    setKennels(kennelsData)
    setBrackets(bracketsData)
    setAddons(addonsData)
    setLoading(false)
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tenant) return

    setSaving(true)
    setError(null)
    setSuccess(false)

    const result = await updateTenantSettings({
      name: tenant.name,
      slug: tenant.slug,
      primaryColor: tenant.primary_color,
      secondaryColor: tenant.secondary_color,
      address: tenant.address || undefined,
      city: tenant.city || undefined,
      state: tenant.state || undefined,
      country: tenant.country,
      postalCode: tenant.postal_code || undefined,
      timezone: tenant.timezone,
      phone: tenant.phone || undefined,
      email: tenant.email || undefined,
      website: tenant.website || undefined,
      description: tenant.description || undefined,
    })

    setSaving(false)
    if ('error' in result && result.error) {
      setError(result.error as string)
    } else {
      setError(null)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  async function saveHotelSettings(e: React.FormEvent) {
    e.preventDefault()
    if (!hotelSettings) return

    setSaving(true)
    setError(null)
    setSuccess(false)

    const result = await updateHotelSettings(hotelSettings)

    setSaving(false)
    if ('error' in result && result.error) {
      setError(result.error as string)
    } else {
      setError(null)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    }
  }

  if (loading || !tenant) {
    return <div className="p-8 text-center text-gray-500">Loading...</div>
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Fraunces, serif' }}>
          Settings
        </h1>
        <p className="text-gray-600 mt-1">Manage your hotel settings, pricing, and kennels</p>
      </div>

      {/* Feature Settings */}
      {hotelSettings && (
        <form onSubmit={saveHotelSettings}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ToggleLeft className="w-5 h-5 text-gray-400" />
                Feature Settings
              </CardTitle>
              <CardDescription>Control which features are enabled for check-ins and bookings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Dog Information Features */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Dog Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <FeatureToggle
                    label="Vaccination Field"
                    description="Show vaccination status field"
                    checked={hotelSettings.enable_vaccination_field}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_vaccination_field: checked } : null)}
                  />
                  <FeatureToggle
                    label="Special Needs"
                    description="Show special needs/notes field"
                    checked={hotelSettings.enable_special_needs}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_special_needs: checked } : null)}
                  />
                  <FeatureToggle
                    label="Feeding Instructions"
                    description="Show feeding instructions field"
                    checked={hotelSettings.enable_feeding_instructions}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_feeding_instructions: checked } : null)}
                  />
                  <FeatureToggle
                    label="Medications"
                    description="Show medications field"
                    checked={hotelSettings.enable_medications}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_medications: checked } : null)}
                  />
                  <FeatureToggle
                    label="Vet Information"
                    description="Show vet name/phone fields"
                    checked={hotelSettings.enable_vet_info}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_vet_info: checked } : null)}
                  />
                  <FeatureToggle
                    label="Microchip"
                    description="Show microchip ID field"
                    checked={hotelSettings.enable_microchip}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_microchip: checked } : null)}
                  />
                  <FeatureToggle
                    label="Weight Management"
                    description="Require weight information"
                    checked={hotelSettings.enable_weight_management}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_weight_management: checked } : null)}
                  />
                  <FeatureToggle
                    label="Breed Tracking"
                    description="Show breed field"
                    checked={hotelSettings.enable_breed_tracking}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_breed_tracking: checked } : null)}
                  />
                  <FeatureToggle
                    label="Color Field"
                    description="Show dog color field"
                    checked={hotelSettings.enable_color_field}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_color_field: checked } : null)}
                  />
                </div>
              </div>

              {/* Services */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Services</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <FeatureToggle
                    label="Pickup Service"
                    description="Offer pickup service"
                    checked={hotelSettings.enable_pickup_service}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_pickup_service: checked } : null)}
                  />
                  <FeatureToggle
                    label="Drop-off Service"
                    description="Offer drop-off service"
                    checked={hotelSettings.enable_dropoff_service}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_dropoff_service: checked } : null)}
                  />
                  <FeatureToggle
                    label="Grooming"
                    description="Offer grooming services"
                    checked={hotelSettings.enable_grooming}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_grooming: checked } : null)}
                  />
                  <FeatureToggle
                    label="Training"
                    description="Offer training services"
                    checked={hotelSettings.enable_training}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_training: checked } : null)}
                  />
                  <FeatureToggle
                    label="Daycare"
                    description="Offer daycare services"
                    checked={hotelSettings.enable_daycare}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, enable_daycare: checked } : null)}
                  />
                </div>
              </div>

              {/* Business Rules */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Business Rules</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <FeatureToggle
                    label="Require Vaccination"
                    description="Require vaccination proof"
                    checked={hotelSettings.require_vaccination}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, require_vaccination: checked } : null)}
                  />
                  <FeatureToggle
                    label="Require Weight"
                    description="Require weight information"
                    checked={hotelSettings.require_weight}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, require_weight: checked } : null)}
                  />
                  <FeatureToggle
                    label="Allow Overbooking"
                    description="Allow bookings beyond capacity"
                    checked={hotelSettings.allow_overbooking}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, allow_overbooking: checked } : null)}
                  />
                  <FeatureToggle
                    label="Allow Past Check-in"
                    description="Allow check-ins for past dates"
                    checked={hotelSettings.allow_past_checkin}
                    onChange={(checked) => setHotelSettings(prev => prev ? { ...prev, allow_past_checkin: checked } : null)}
                  />
                </div>
              </div>

              {/* Pricing Model */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Pricing Model</h3>
                <div className="max-w-xs">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    How do you charge for kennels?
                  </label>
                  <Select
                    value={hotelSettings.pricing_model || 'weight_based'}
                    onChange={(e) => setHotelSettings(prev => prev ? {
                      ...prev,
                      pricing_model: e.target.value
                    } : null)}
                    options={[
                      { value: 'weight_based', label: 'By Dog Weight (pricing brackets)' },
                      { value: 'kennel_based', label: 'By Kennel Size (kennel rates)' }
                    ]}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {hotelSettings.pricing_model === 'weight_based'
                      ? 'Dogs are charged based on their weight using pricing brackets'
                      : 'Dogs are charged based on the kennel size they occupy'
                    }
                  </p>
                </div>
              </div>

              {/* Capacity Settings */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Capacity Settings</h3>
                <div className="max-w-xs">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Dogs Allowed (leave empty for unlimited)
                  </label>
                  <Input
                    type="number"
                    value={hotelSettings.max_dogs_allowed || ''}
                    onChange={(e) => setHotelSettings(prev => prev ? {
                      ...prev,
                      max_dogs_allowed: e.target.value ? parseInt(e.target.value) : null
                    } : null)}
                    placeholder="Unlimited"
                    min="1"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Feature Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      )}

      {/* Hotel Settings */}
      <form onSubmit={handleSaveSettings}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5 text-gray-400" />
              Hotel Information
            </CardTitle>
            <CardDescription>Update your hotel&apos;s public profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 text-red-700">
                <AlertCircle className="w-5 h-5" />
                <p>{error}</p>
              </div>
            )}
            {success && (
              <div className="flex items-center gap-2 p-4 rounded-lg bg-green-50 text-green-700">
                <Check className="w-5 h-5" />
                <p>Settings saved successfully!</p>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                label="Hotel Name"
                value={tenant.name}
                onChange={(e) => setTenant({ ...tenant, name: e.target.value })}
                required
              />
              <Input
                label="URL Slug"
                value={tenant.slug}
                onChange={(e) => setTenant({ ...tenant, slug: e.target.value })}
                hint={`Your public URL: /h/${tenant.slug}`}
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={tenant.primary_color}
                    onChange={(e) => setTenant({ ...tenant, primary_color: e.target.value })}
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <Input
                    value={tenant.primary_color}
                    onChange={(e) => setTenant({ ...tenant, primary_color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={tenant.secondary_color}
                    onChange={(e) => setTenant({ ...tenant, secondary_color: e.target.value })}
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <Input
                    value={tenant.secondary_color}
                    onChange={(e) => setTenant({ ...tenant, secondary_color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            <Input
              label="Address"
              value={tenant.address || ''}
              onChange={(e) => setTenant({ ...tenant, address: e.target.value })}
            />

            <div className="grid md:grid-cols-3 gap-4">
              <Input
                label="City"
                value={tenant.city || ''}
                onChange={(e) => setTenant({ ...tenant, city: e.target.value })}
              />
              <Input
                label="State"
                value={tenant.state || ''}
                onChange={(e) => setTenant({ ...tenant, state: e.target.value })}
              />
              <Input
                label="Postal Code"
                value={tenant.postal_code || ''}
                onChange={(e) => setTenant({ ...tenant, postal_code: e.target.value })}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Input
                type="email"
                label="Email"
                value={tenant.email || ''}
                onChange={(e) => setTenant({ ...tenant, email: e.target.value })}
              />
              <Input
                type="tel"
                label="Phone"
                value={tenant.phone || ''}
                onChange={(e) => setTenant({ ...tenant, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={tenant.description || ''}
                onChange={(e) => setTenant({ ...tenant, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50"
                placeholder="Describe your hotel..."
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" isLoading={saving}>
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Kennels */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Home className="w-5 h-5 text-gray-400" />
              Kennels
            </CardTitle>
            <CardDescription>Manage your kennel capacity</CardDescription>
          </div>
          <Button onClick={() => setShowKennelModal(true)} variant="outline" size="sm" className="gap-1">
            <Plus className="w-4 h-4" />
            Add Kennel
          </Button>
        </CardHeader>
        <CardContent>
          {kennels.filter(k => k.is_active).length === 0 ? (
            <p className="text-gray-500 text-center py-4">No kennels configured</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kennels.filter(k => k.is_active).map(kennel => (
                <div key={kennel.id} className="p-4 rounded-xl bg-gray-50 border border-gray-100 group hover:border-gray-200 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{kennel.name}</p>
                      <p className="text-sm text-gray-500 capitalize">
                        {kennel.size}
                        {kennel.max_weight_kg && ` • Max ${kennel.max_weight_kg}kg`}
                        {kennel.daily_rate && ` • $${kennel.daily_rate}/night`}
                      </p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditingKennel(kennel)}
                        className="p-1 rounded text-gray-400 hover:text-indigo-600 hover:bg-white transition-colors"
                        title="Edit kennel"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm('Are you sure you want to delete this kennel?')) {
                            const result = await deleteKennel(kennel.id)
                            if ('error' in result && result.error) {
                              alert(result.error)
                            } else {
                              loadData()
                            }
                          }
                        }}
                        className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-white transition-colors"
                        title="Delete kennel"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pricing Brackets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-gray-400" />
              Pricing Brackets
            </CardTitle>
            <CardDescription>Weight-based pricing tiers</CardDescription>
          </div>
          <Button onClick={() => setShowBracketModal(true)} variant="outline" size="sm" className="gap-1">
            <Plus className="w-4 h-4" />
            Add Bracket
          </Button>
        </CardHeader>
        <CardContent>
          {brackets.filter(b => b.is_active).length === 0 ? (
            <p className="text-gray-500 text-center py-4">No pricing brackets configured</p>
          ) : (
            <div className="space-y-3">
              {brackets.filter(b => b.is_active).map(bracket => (
                <div key={bracket.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100 group hover:border-gray-200 transition-colors">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{bracket.name}</p>
                    <p className="text-sm text-gray-500">
                      {bracket.min_weight_kg}kg - {bracket.max_weight_kg ? `${bracket.max_weight_kg}kg` : 'No limit'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold text-indigo-600">
                      {formatCurrency(bracket.daily_rate)}/night
                    </p>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditingBracket(bracket)}
                        className="p-1 rounded text-gray-400 hover:text-indigo-600 hover:bg-white transition-colors"
                        title="Edit bracket"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm('Are you sure you want to delete this pricing bracket?')) {
                            const result = await deletePricingBracket(bracket.id)
                            if ('error' in result && result.error) {
                              alert(result.error)
                            } else {
                              loadData()
                            }
                          }
                        }}
                        className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-white transition-colors"
                        title="Delete bracket"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add-ons */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-gray-400" />
              Add-ons
            </CardTitle>
            <CardDescription>Optional services and extras</CardDescription>
          </div>
          <Button onClick={() => setShowAddonModal(true)} variant="outline" size="sm" className="gap-1">
            <Plus className="w-4 h-4" />
            Add Service
          </Button>
        </CardHeader>
        <CardContent>
          {addons.filter(a => a.is_active).length === 0 ? (
            <p className="text-gray-500 text-center py-4">No add-ons configured</p>
          ) : (
            <div className="space-y-3">
              {addons.filter(a => a.is_active).map(addon => (
                <div key={addon.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div>
                    <p className="font-medium text-gray-900">{addon.name}</p>
                    <p className="text-sm text-gray-500 capitalize">
                      {addon.addon_type === 'per_day' ? 'Per day' : addon.addon_type === 'per_stay' ? 'Per stay' : 'One-time'}
                    </p>
                  </div>
                  <p className="font-semibold text-indigo-600">
                    {formatCurrency(addon.price)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <AddKennelModal
        isOpen={showKennelModal}
        onClose={() => setShowKennelModal(false)}
        onSuccess={() => {
          setShowKennelModal(false)
          loadData()
        }}
      />
      <AddBracketModal
        isOpen={showBracketModal}
        onClose={() => setShowBracketModal(false)}
        onSuccess={() => {
          setShowBracketModal(false)
          loadData()
        }}
      />
      <AddAddonModal
        isOpen={showAddonModal}
        onClose={() => setShowAddonModal(false)}
        onSuccess={() => {
          setShowAddonModal(false)
          loadData()
        }}
      />

      {/* Edit Modals */}
      {editingKennel && (
        <EditKennelModal
          kennel={editingKennel}
          isOpen={!!editingKennel}
          onClose={() => setEditingKennel(null)}
          onSuccess={() => {
            setEditingKennel(null)
            loadData()
          }}
        />
      )}

      {editingBracket && (
        <EditBracketModal
          bracket={editingBracket}
          isOpen={!!editingBracket}
          onClose={() => setEditingBracket(null)}
          onSuccess={() => {
            setEditingBracket(null)
            loadData()
          }}
        />
      )}
    </div>
  )
}

function AddKennelModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: '', size: 'medium', maxWeightKg: '', dailyRate: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await createKennel({
      name: formData.name,
      size: formData.size as 'small' | 'medium' | 'large' | 'xlarge',
      maxWeightKg: formData.maxWeightKg ? parseFloat(formData.maxWeightKg) : null,
      dailyRate: formData.dailyRate ? parseFloat(formData.dailyRate) : null,
    })

    setLoading(false)
    if ('error' in result && result.error) {
      setError(result.error as string)
    } else {
      setFormData({ name: '', size: 'medium', maxWeightKg: '', dailyRate: '' })
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Kennel">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
        <Input label="Name" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} required />
        <Select label="Size" value={formData.size} onChange={(e) => setFormData(p => ({ ...p, size: e.target.value }))} options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }, { value: 'xlarge', label: 'Extra Large' }]} />
        <Input type="number" label="Max Weight (kg) - Optional" value={formData.maxWeightKg} onChange={(e) => setFormData(p => ({ ...p, maxWeightKg: e.target.value }))} step="0.1" min="0" />
        <Input type="number" label="Daily Rate ($) - Optional" value={formData.dailyRate} onChange={(e) => setFormData(p => ({ ...p, dailyRate: e.target.value }))} step="0.01" min="0" />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={loading}>Add Kennel</Button>
        </div>
      </form>
    </Modal>
  )
}

function AddBracketModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: '', minWeightKg: '0', maxWeightKg: '', dailyRate: '', sortOrder: '0' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await createPricingBracket({
      name: formData.name,
      minWeightKg: parseFloat(formData.minWeightKg),
      maxWeightKg: formData.maxWeightKg ? parseFloat(formData.maxWeightKg) : null,
      dailyRate: parseFloat(formData.dailyRate),
      sortOrder: parseInt(formData.sortOrder),
    })

    setLoading(false)
    if ('error' in result && result.error) {
      setError(result.error as string)
    } else {
      setFormData({ name: '', minWeightKg: '0', maxWeightKg: '', dailyRate: '', sortOrder: '0' })
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Pricing Bracket">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
        <Input label="Name (e.g., 'Small Dogs')" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} required />
        <div className="grid grid-cols-2 gap-4">
          <Input type="number" label="Min Weight (kg)" value={formData.minWeightKg} onChange={(e) => setFormData(p => ({ ...p, minWeightKg: e.target.value }))} step="0.1" min="0" required />
          <Input type="number" label="Max Weight (kg) - Leave empty for no limit" value={formData.maxWeightKg} onChange={(e) => setFormData(p => ({ ...p, maxWeightKg: e.target.value }))} step="0.1" min="0" />
        </div>
        <Input type="number" label="Daily Rate ($)" value={formData.dailyRate} onChange={(e) => setFormData(p => ({ ...p, dailyRate: e.target.value }))} step="0.01" min="0" required />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={loading}>Add Bracket</Button>
        </div>
      </form>
    </Modal>
  )
}

function AddAddonModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: '', description: '', price: '', addonType: 'flat' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await createAddon({
      name: formData.name,
      description: formData.description || undefined,
      price: parseFloat(formData.price),
      addonType: formData.addonType as 'flat' | 'per_day' | 'per_stay',
    })

    setLoading(false)
    if ('error' in result && result.error) {
      setError(result.error as string)
    } else {
      setFormData({ name: '', description: '', price: '', addonType: 'flat' })
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Add-on Service">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
        <Input label="Name" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} required />
        <Input label="Description (Optional)" value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} />
        <div className="grid grid-cols-2 gap-4">
          <Input type="number" label="Price ($)" value={formData.price} onChange={(e) => setFormData(p => ({ ...p, price: e.target.value }))} step="0.01" min="0" required />
          <Select label="Type" value={formData.addonType} onChange={(e) => setFormData(p => ({ ...p, addonType: e.target.value }))} options={[{ value: 'flat', label: 'One-time' }, { value: 'per_day', label: 'Per Day' }, { value: 'per_stay', label: 'Per Stay' }]} />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={loading}>Add Service</Button>
        </div>
      </form>
    </Modal>
  )
}

function FeatureToggle({
  label,
  description,
  checked,
  onChange
}: {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-lg border border-gray-200 bg-white">
      <div className="flex-shrink-0 mt-0.5">
        <button
          type="button"
          onClick={() => onChange(!checked)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            checked ? 'bg-indigo-600' : 'bg-gray-200'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              checked ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-medium text-gray-900">{label}</h4>
          {checked ? (
            <ToggleRight className="w-4 h-4 text-indigo-600" />
          ) : (
            <ToggleLeft className="w-4 h-4 text-gray-400" />
          )}
        </div>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>
    </div>
  )
}

function EditKennelModal({ kennel, isOpen, onClose, onSuccess }: { kennel: Kennel; isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: kennel.name,
    size: kennel.size,
    maxWeightKg: kennel.max_weight_kg?.toString() || '',
    dailyRate: kennel.daily_rate?.toString() || ''
  })

  // Update form data when kennel changes
  useEffect(() => {
    setFormData({
      name: kennel.name,
      size: kennel.size,
      maxWeightKg: kennel.max_weight_kg?.toString() || '',
      dailyRate: kennel.daily_rate?.toString() || ''
    })
  }, [kennel])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await updateKennel(kennel.id, {
      name: formData.name,
      size: formData.size as 'small' | 'medium' | 'large' | 'xlarge',
      maxWeightKg: formData.maxWeightKg ? parseFloat(formData.maxWeightKg) : null,
      dailyRate: formData.dailyRate ? parseFloat(formData.dailyRate) : null,
    })

    setLoading(false)
    if ('error' in result && result.error) {
      setError(result.error as string)
    } else {
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Kennel">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
        <Input label="Name" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} required />
        <Select label="Size" value={formData.size} onChange={(e) => setFormData(p => ({ ...p, size: e.target.value as 'small' | 'medium' | 'large' | 'xlarge' }))} options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }, { value: 'xlarge', label: 'Extra Large' }]} />
        <Input type="number" label="Max Weight (kg) - Optional" value={formData.maxWeightKg} onChange={(e) => setFormData(p => ({ ...p, maxWeightKg: e.target.value }))} step="0.1" min="0" />
        <Input type="number" label="Daily Rate ($) - Optional" value={formData.dailyRate} onChange={(e) => setFormData(p => ({ ...p, dailyRate: e.target.value }))} step="0.01" min="0" />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={loading}>Update Kennel</Button>
        </div>
      </form>
    </Modal>
  )
}

function EditBracketModal({ bracket, isOpen, onClose, onSuccess }: { bracket: PricingBracket; isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: bracket.name,
    minWeightKg: bracket.min_weight_kg.toString(),
    maxWeightKg: bracket.max_weight_kg?.toString() || '',
    dailyRate: bracket.daily_rate.toString(),
    sortOrder: bracket.sort_order.toString()
  })

  // Update form data when bracket changes
  useEffect(() => {
    setFormData({
      name: bracket.name,
      minWeightKg: bracket.min_weight_kg.toString(),
      maxWeightKg: bracket.max_weight_kg?.toString() || '',
      dailyRate: bracket.daily_rate.toString(),
      sortOrder: bracket.sort_order.toString()
    })
  }, [bracket])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await updatePricingBracket(bracket.id, {
      name: formData.name,
      minWeightKg: parseFloat(formData.minWeightKg),
      maxWeightKg: formData.maxWeightKg ? parseFloat(formData.maxWeightKg) : null,
      dailyRate: parseFloat(formData.dailyRate),
      sortOrder: parseInt(formData.sortOrder),
    })

    setLoading(false)
    if ('error' in result && result.error) {
      setError(result.error as string)
    } else {
      onSuccess()
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Pricing Bracket">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
        <Input label="Name (e.g., 'Small Dogs')" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} required />
        <div className="grid grid-cols-2 gap-4">
          <Input type="number" label="Min Weight (kg)" value={formData.minWeightKg} onChange={(e) => setFormData(p => ({ ...p, minWeightKg: e.target.value }))} step="0.1" min="0" required />
          <Input type="number" label="Max Weight (kg) - Leave empty for no limit" value={formData.maxWeightKg} onChange={(e) => setFormData(p => ({ ...p, maxWeightKg: e.target.value }))} step="0.1" min="0" />
        </div>
        <Input type="number" label="Daily Rate ($)" value={formData.dailyRate} onChange={(e) => setFormData(p => ({ ...p, dailyRate: e.target.value }))} step="0.01" min="0" required />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={loading}>Update Bracket</Button>
        </div>
      </form>
    </Modal>
  )
}
