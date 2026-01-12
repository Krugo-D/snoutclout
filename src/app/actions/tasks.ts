'use server'

import { createClient } from '@/lib/supabase/server'
import { getStaffProfile } from './auth'
import { z } from 'zod'

const taskSchema = z.object({
  booking_id: z.string().uuid().optional().nullable(),
  dog_id: z.string().uuid().optional().nullable(),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  task_type: z.string().optional().nullable(),
  frequency: z.enum(['once', 'daily', 'weekly', 'custom']).default('once'),
  custom_schedule: z.string().optional().nullable(),
  due_date: z.string().optional().nullable(),
  due_time: z.string().optional().nullable(),
  assigned_to: z.string().uuid().optional().nullable(),
  notes: z.string().optional().nullable(),
})

export async function createTask(data: z.infer<typeof taskSchema>) {
  const profile = await getStaffProfile()
  if (!profile) {
    return { error: 'Unauthorized' }
  }

  const validation = taskSchema.safeParse(data)
  if (!validation.success) {
    return { error: validation.error.issues[0].message }
  }

  const supabase = await createClient()
  const { data: task, error } = await supabase
    .from('tasks')
    .insert({
      tenant_id: profile.tenant_id,
      booking_id: validation.data.booking_id || null,
      dog_id: validation.data.dog_id || null,
      title: validation.data.title,
      description: validation.data.description || null,
      task_type: validation.data.task_type || null,
      frequency: validation.data.frequency,
      custom_schedule: validation.data.custom_schedule || null,
      due_date: validation.data.due_date || null,
      due_time: validation.data.due_time || null,
      assigned_to: validation.data.assigned_to || null,
      notes: validation.data.notes || null,
      created_by: profile.id,
    } as any)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  return { task }
}

export async function getTodayTasks() {
  const profile = await getStaffProfile()
  if (!profile) {
    return { error: 'Unauthorized' }
  }

  const today = new Date().toISOString().split('T')[0]
  const supabase = await createClient()

  const { data: tasks, error } = await supabase
    .from('tasks')
    .select(`
      *,
      dog:dogs(name, breed),
      booking:bookings(check_in_date, check_out_date),
      assigned_staff:staff_profiles!tasks_assigned_to_fkey(first_name, last_name)
    `)
    .eq('tenant_id', profile.tenant_id)
    .or(`due_date.is.null,due_date.eq.${today}`)
    .in('status', ['pending', 'in_progress'])
    .order('due_time', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true })

  if (error) {
    return { error: error.message }
  }

  return { tasks: tasks || [] }
}

export async function updateTaskStatus(taskId: string, status: 'pending' | 'in_progress' | 'completed' | 'skipped') {
  const profile = await getStaffProfile()
  if (!profile) {
    return { error: 'Unauthorized' }
  }

  const supabase = await createClient()
  const updateData: any = { status }
  
  if (status === 'completed') {
    updateData.completed_at = new Date().toISOString()
    updateData.completed_by = profile.id
  }

  const { data: task, error } = await supabase
    .from('tasks')
    .update(updateData)
    .eq('id', taskId)
    .eq('tenant_id', profile.tenant_id)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  return { task }
}
