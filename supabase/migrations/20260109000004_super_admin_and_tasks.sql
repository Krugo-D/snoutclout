-- SnoutCloud: Super Admin and Tasks System

-- ============================================
-- SUPER ADMINS (Platform administrators)
-- ============================================
CREATE TABLE super_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_super_admins_user_id ON super_admins(user_id);

-- Enable RLS
ALTER TABLE super_admins ENABLE ROW LEVEL SECURITY;

-- Super admins can view their own profile
CREATE POLICY "Super admins can view own profile"
  ON super_admins FOR SELECT
  USING (user_id = auth.uid());

-- Only super admins can view all super admins (for management)
CREATE POLICY "Super admins can view all"
  ON super_admins FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM super_admins 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

-- ============================================
-- TASKS (Daily tasks for hotel staff)
-- ============================================
CREATE TYPE task_frequency AS ENUM ('once', 'daily', 'weekly', 'custom');
CREATE TYPE task_status AS ENUM ('pending', 'in_progress', 'completed', 'skipped');

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE, -- Optional: task related to a booking
  dog_id UUID REFERENCES dogs(id) ON DELETE SET NULL, -- Optional: task for specific dog
  title VARCHAR(255) NOT NULL,
  description TEXT,
  task_type VARCHAR(50), -- e.g., 'feeding', 'medication', 'exercise', 'photo_update', 'custom'
  frequency task_frequency NOT NULL DEFAULT 'once',
  custom_schedule TEXT, -- For custom frequencies (e.g., "Monday, Wednesday, Friday")
  due_date DATE,
  due_time TIME,
  status task_status NOT NULL DEFAULT 'pending',
  assigned_to UUID REFERENCES staff_profiles(id) ON DELETE SET NULL,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES staff_profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_by UUID REFERENCES staff_profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tasks_tenant_id ON tasks(tenant_id);
CREATE INDEX idx_tasks_booking_id ON tasks(booking_id);
CREATE INDEX idx_tasks_dog_id ON tasks(dog_id);
CREATE INDEX idx_tasks_due_date ON tasks(tenant_id, due_date, status);
CREATE INDEX idx_tasks_status ON tasks(tenant_id, status);

-- Enable RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Staff can view tasks for their tenant
CREATE POLICY "Staff can view tenant tasks"
  ON tasks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles 
      WHERE user_id = auth.uid() 
        AND tenant_id = tasks.tenant_id 
        AND is_active = true
    )
  );

-- Staff can create tasks for their tenant
CREATE POLICY "Staff can create tasks"
  ON tasks FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM staff_profiles 
      WHERE user_id = auth.uid() 
        AND tenant_id = tasks.tenant_id 
        AND is_active = true
    )
  );

-- Staff can update tasks for their tenant
CREATE POLICY "Staff can update tasks"
  ON tasks FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles 
      WHERE user_id = auth.uid() 
        AND tenant_id = tasks.tenant_id 
        AND is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM staff_profiles 
      WHERE user_id = auth.uid() 
        AND tenant_id = tasks.tenant_id 
        AND is_active = true
    )
  );

-- Staff can delete tasks for their tenant
CREATE POLICY "Staff can delete tasks"
  ON tasks FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM staff_profiles 
      WHERE user_id = auth.uid() 
        AND tenant_id = tasks.tenant_id 
        AND is_active = true
    )
  );

-- Updated_at trigger for tasks
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_super_admins_updated_at BEFORE UPDATE ON super_admins FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
