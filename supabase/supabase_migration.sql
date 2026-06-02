-- SCRIPT DE SÉCURISATION ET OPTIMISATION COMPLET V2 (OM Express)

-- 1. Mise à jour de la structure des profils (Champs spécifiques par rôle)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS company_name text,
ADD COLUMN IF NOT EXISTS rc_number text,
ADD COLUMN IF NOT EXISTS credit_limit decimal(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_tax_exempt boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS is_online boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS account_status text DEFAULT 'active',
ADD COLUMN IF NOT EXISTS vehicle_type text,
ADD COLUMN IF NOT EXISTS license_number text,
ADD COLUMN IF NOT EXISTS rating decimal(3,2) DEFAULT 5.0,
ADD COLUMN IF NOT EXISTS managed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS current_debt decimal(12,2) DEFAULT 0;

-- 2. Mise à jour de la structure des commandes
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS agent_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS service text DEFAULT 'Standard',
ADD COLUMN IF NOT EXISTS is_enterprise_order boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS progress decimal(3,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS current_step integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS otp_code text,
ADD COLUMN IF NOT EXISTS signature_url text,
ADD COLUMN IF NOT EXISTS pickup_lat decimal(9,6),
ADD COLUMN IF NOT EXISTS pickup_lng decimal(9,6),
ADD COLUMN IF NOT EXISTS delivery_lat decimal(9,6),
ADD COLUMN IF NOT EXISTS delivery_lng decimal(9,6),
ADD COLUMN IF NOT EXISTS recipient_name text,
ADD COLUMN IF NOT EXISTS recipient_phone text,
ADD COLUMN IF NOT EXISTS item_type text,
ADD COLUMN IF NOT EXISTS value decimal(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS price_value decimal(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'cash',
ADD COLUMN IF NOT EXISTS payment_time text DEFAULT 'at_delivery',
ADD COLUMN IF NOT EXISTS delivered_at timestamp with time zone,
ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();

-- 3. Création des tables de support
CREATE TABLE IF NOT EXISTS public.order_tracking (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    step integer NOT NULL,
    label text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.agent_locations (
    agent_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    latitude decimal(9,6) NOT NULL,
    longitude decimal(9,6) NOT NULL,
    heading decimal(5,2),
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.hubs (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    name text NOT NULL,
    address text NOT NULL,
    latitude decimal(9,6),
    longitude decimal(9,6),
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.system_config (
    key text PRIMARY KEY,
    value jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.enterprise_team_members (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    enterprise_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    full_name text NOT NULL,
    role text NOT NULL DEFAULT 'Collaborateur',
    orders_count integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.enterprise_documents (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    enterprise_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    doc_type text NOT NULL DEFAULT 'Contrat',
    status text NOT NULL DEFAULT 'En attente',
    file_size text NOT NULL DEFAULT '0 MB',
    file_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.enterprise_pickup_schedules (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    enterprise_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    day_label text NOT NULL,
    time_label text NOT NULL,
    location_label text NOT NULL,
    status text NOT NULL DEFAULT 'active',
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.enterprise_order_templates (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    enterprise_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    name text NOT NULL,
    route_label text NOT NULL,
    items_label text NOT NULL,
    frequency_label text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.agent_notifications (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    agent_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    type text NOT NULL DEFAULT 'job',
    is_read boolean NOT NULL DEFAULT false,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.agent_status (
    agent_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    is_online boolean NOT NULL DEFAULT false,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.agent_chat_messages (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    sender_role text NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.manager_disputes (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    manager_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
    title text NOT NULL,
    description text,
    reporter_name text NOT NULL,
    reporter_role text NOT NULL DEFAULT 'client',
    priority text NOT NULL DEFAULT 'medium',
    status text NOT NULL DEFAULT 'pending',
    resolved_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    admin_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    log_type text NOT NULL DEFAULT 'system',
    action text NOT NULL,
    actor_name text NOT NULL,
    target_name text,
    metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- 4. Sécurité des rôles : On force le rôle 'client' à la création via Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
    new_display_id text;
    requested_role text;
BEGIN
    new_display_id := 'REF-' || upper(substring(replace(new.id::text, '-', ''), 1, 8));
    requested_role := CASE
        -- Never allow privilege escalation via user-provided metadata at signup.
        -- Only allow "public" roles; admin/manager roles must be granted server-side.
        WHEN COALESCE(new.raw_user_meta_data->>'user_type', new.raw_user_meta_data->>'role') IN ('client', 'enterprise', 'agent', 'driver', 'livreur')
            THEN COALESCE(new.raw_user_meta_data->>'user_type', new.raw_user_meta_data->>'role')
        ELSE 'client'
    END;

    INSERT INTO public.profiles (
        id, 
        display_id, 
        full_name, 
        phone, 
        role,
        user_type,
        city, 
        country,
        ifu,
        gender,
        company_name
    )
    VALUES (
        new.id, 
        new_display_id,
        COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Utilisateur'),
        new.raw_user_meta_data->>'phone',
        requested_role,
        requested_role,
        new.raw_user_meta_data->>'city',
        COALESCE(new.raw_user_meta_data->>'country', 'Bénin'),
        CASE WHEN requested_role = 'enterprise' THEN new.raw_user_meta_data->>'ifu' ELSE NULL END,
        CASE WHEN requested_role = 'client' THEN new.raw_user_meta_data->>'gender' ELSE NULL END,
        CASE WHEN requested_role = 'enterprise' THEN new.raw_user_meta_data->>'company_name' ELSE NULL END
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.check_signup_conflict(candidate_email text, candidate_phone text)
RETURNS TABLE(email_exists boolean, phone_exists boolean)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    EXISTS (
      SELECT 1
      FROM auth.users
      WHERE lower(email) = lower(candidate_email)
    ) AS email_exists,
    EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE phone = candidate_phone
    ) AS phone_exists;
$$;

CREATE OR REPLACE FUNCTION public.check_email_account_exists(candidate_email text)
RETURNS TABLE(email_exists boolean)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    EXISTS (
      SELECT 1
      FROM auth.users
      WHERE lower(email) = lower(candidate_email)
    ) AS email_exists;
$$;

-- 5. Index de performance
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_agent_id ON public.orders(agent_id);
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id ON public.wallet_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON public.addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_order_tracking_order_id ON public.order_tracking(order_id);
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON public.profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_profiles_managed_by ON public.profiles(managed_by);
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_phone_unique
ON public.profiles(phone)
WHERE phone IS NOT NULL;

-- 6. Correction des politiques RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enterprise_team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enterprise_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enterprise_pickup_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enterprise_order_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manager_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Politiques Profils (Ajout Management)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles 
FOR SELECT USING (auth.uid() = id OR auth.uid() = managed_by OR (SELECT user_type FROM public.profiles WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Users can update own safe profile fields" ON public.profiles;
CREATE POLICY "Users can update own safe profile fields" ON public.profiles
FOR UPDATE USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Managers and admins can view profiles" ON public.profiles;
CREATE POLICY "Managers and admins can view profiles" ON public.profiles
FOR SELECT USING (
    EXISTS (
        SELECT 1
        FROM public.profiles AS current_profile
        WHERE current_profile.id = auth.uid()
          AND current_profile.user_type IN ('manager', 'admin')
    )
);

-- Politiques Orders (Ajout Management)
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" ON public.orders 
FOR SELECT USING (
    auth.uid() = user_id 
    OR auth.uid() = agent_id 
    OR (status = 'pending' AND (SELECT user_type FROM public.profiles WHERE id = auth.uid()) IN ('agent', 'driver', 'manager', 'admin'))
);

DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
CREATE POLICY "Users can insert own orders" ON public.orders
FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update assigned or own orders" ON public.orders;
CREATE POLICY "Users can update assigned or own orders" ON public.orders
FOR UPDATE USING (
    auth.uid() = user_id
    OR auth.uid() = agent_id
    OR (SELECT user_type FROM public.profiles WHERE id = auth.uid()) IN ('manager', 'admin')
)
WITH CHECK (
    auth.uid() = user_id
    OR auth.uid() = agent_id
    OR (SELECT user_type FROM public.profiles WHERE id = auth.uid()) IN ('manager', 'admin')
);

DROP POLICY IF EXISTS "Users can view tracking for visible orders" ON public.order_tracking;
CREATE POLICY "Users can view tracking for visible orders" ON public.order_tracking
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.orders
        WHERE orders.id = order_tracking.order_id
          AND (orders.user_id = auth.uid() OR orders.agent_id = auth.uid())
    )
    OR (SELECT user_type FROM public.profiles WHERE id = auth.uid()) IN ('manager', 'admin')
);

DROP POLICY IF EXISTS "Agents can add tracking to assigned orders" ON public.order_tracking;
CREATE POLICY "Agents can add tracking to assigned orders" ON public.order_tracking
FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.orders
        WHERE orders.id = order_tracking.order_id
          AND orders.agent_id = auth.uid()
    )
    OR (SELECT user_type FROM public.profiles WHERE id = auth.uid()) IN ('manager', 'admin')
);

DROP POLICY IF EXISTS "Agents manage own location" ON public.agent_locations;
CREATE POLICY "Agents manage own location" ON public.agent_locations
FOR ALL USING (auth.uid() = agent_id)
WITH CHECK (auth.uid() = agent_id);

DROP POLICY IF EXISTS "Authenticated users can read system config" ON public.system_config;
CREATE POLICY "Authenticated users can read system config" ON public.system_config
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins can manage system config" ON public.system_config;
CREATE POLICY "Admins can manage system config" ON public.system_config
FOR ALL USING (
    EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type = 'admin'
    )
);

DROP POLICY IF EXISTS "Enterprise users manage team members" ON public.enterprise_team_members;
CREATE POLICY "Enterprise users manage team members" ON public.enterprise_team_members
FOR ALL USING (auth.uid() = enterprise_id);

DROP POLICY IF EXISTS "Enterprise users manage documents" ON public.enterprise_documents;
CREATE POLICY "Enterprise users manage documents" ON public.enterprise_documents
FOR ALL USING (auth.uid() = enterprise_id);

DROP POLICY IF EXISTS "Enterprise users manage pickup schedules" ON public.enterprise_pickup_schedules;
CREATE POLICY "Enterprise users manage pickup schedules" ON public.enterprise_pickup_schedules
FOR ALL USING (auth.uid() = enterprise_id);

DROP POLICY IF EXISTS "Enterprise users manage order templates" ON public.enterprise_order_templates;
CREATE POLICY "Enterprise users manage order templates" ON public.enterprise_order_templates
FOR ALL USING (auth.uid() = enterprise_id);

DROP POLICY IF EXISTS "Agents manage notifications" ON public.agent_notifications;
CREATE POLICY "Agents manage notifications" ON public.agent_notifications
FOR ALL USING (auth.uid() = agent_id);

DROP POLICY IF EXISTS "Agents manage status" ON public.agent_status;
CREATE POLICY "Agents manage status" ON public.agent_status
FOR ALL USING (auth.uid() = agent_id);

DROP POLICY IF EXISTS "Visible users manage chat" ON public.agent_chat_messages;
CREATE POLICY "Visible users manage chat" ON public.agent_chat_messages
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.orders
        WHERE orders.id = agent_chat_messages.order_id
          AND (orders.agent_id = auth.uid() OR orders.user_id = auth.uid())
    )
);

DROP POLICY IF EXISTS "Managers and admins manage disputes" ON public.manager_disputes;
CREATE POLICY "Managers and admins manage disputes" ON public.manager_disputes
FOR ALL USING (
    manager_id = auth.uid()
    OR EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type = 'admin'
    )
);

DROP POLICY IF EXISTS "Admins manage audit logs" ON public.admin_audit_logs;
CREATE POLICY "Admins manage audit logs" ON public.admin_audit_logs
FOR ALL USING (
    EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type = 'admin'
    )
);

DROP POLICY IF EXISTS "Users can view assigned agent location" ON public.agent_locations;
CREATE POLICY "Users can view assigned agent location" ON public.agent_locations
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.orders
        WHERE orders.agent_id = agent_locations.agent_id
          AND (orders.user_id = auth.uid() OR orders.agent_id = auth.uid())
          AND orders.status IN ('assigned', 'in_progress', 'picked_up')
    )
    OR (SELECT user_type FROM public.profiles WHERE id = auth.uid()) IN ('manager', 'admin')
);

-- 7. Automatisation de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone DEFAULT now();

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 8. Fonction atomique pour accepter une commande (RPC)
CREATE OR REPLACE FUNCTION accept_order_v2(target_order_id uuid, target_agent_id uuid)
RETURNS json AS $$
DECLARE
    updated_rows int;
BEGIN
    IF auth.uid() IS DISTINCT FROM target_agent_id
       AND (SELECT user_type FROM public.profiles WHERE id = auth.uid()) NOT IN ('manager', 'admin') THEN
        RETURN json_build_object('success', false, 'message', 'Action non autorisée');
    END IF;

    IF (SELECT user_type FROM public.profiles WHERE id = target_agent_id) NOT IN ('agent', 'driver', 'livreur') THEN
        RETURN json_build_object('success', false, 'message', 'Profil agent invalide');
    END IF;

    UPDATE public.orders
    SET agent_id = target_agent_id,
        status = 'assigned',
        updated_at = now()
    WHERE id = target_order_id 
      AND status = 'pending'
      AND agent_id IS NULL;

    GET DIAGNOSTICS updated_rows = ROW_COUNT;

    IF updated_rows > 0 THEN
        RETURN json_build_object('success', true);
    ELSE
        RETURN json_build_object('success', false, 'message', 'Commande déjà prise ou indisponible');
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.manager_finalize_user_creation(
    target_user_id uuid,
    target_full_name text,
    target_phone text,
    target_role text,
    target_city text DEFAULT NULL,
    target_gender text DEFAULT NULL,
    target_vehicle_type text DEFAULT NULL,
    target_ifu text DEFAULT NULL
)
RETURNS json AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type IN ('manager', 'admin')
    ) THEN
        RETURN json_build_object('success', false, 'message', 'Action non autorisee');
    END IF;

    UPDATE public.profiles
    SET
        full_name = COALESCE(target_full_name, full_name),
        phone = COALESCE(target_phone, phone),
        role = target_role,
        user_type = target_role,
        city = COALESCE(target_city, city),
        gender = CASE WHEN target_role = 'client' THEN target_gender ELSE gender END,
        vehicle_type = CASE WHEN target_role = 'agent' THEN target_vehicle_type ELSE vehicle_type END,
        ifu = CASE WHEN target_role = 'enterprise' THEN target_ifu ELSE ifu END,
        managed_by = auth.uid(),
        account_status = CASE WHEN target_role = 'agent' THEN 'active' ELSE account_status END
    WHERE id = target_user_id;

    IF target_role = 'agent' THEN
        INSERT INTO public.agent_status (agent_id, is_online)
        VALUES (target_user_id, false)
        ON CONFLICT (agent_id) DO UPDATE
        SET is_online = excluded.is_online, updated_at = now();
    END IF;

    RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.manager_set_agent_status(
    target_agent_id uuid,
    next_status text
)
RETURNS json AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type IN ('manager', 'admin')
    ) THEN
        RETURN json_build_object('success', false, 'message', 'Action non autorisee');
    END IF;

    UPDATE public.profiles
    SET
        account_status = next_status,
        is_online = next_status IN ('active', 'busy'),
        managed_by = COALESCE(managed_by, auth.uid())
    WHERE id = target_agent_id
      AND user_type IN ('agent', 'driver', 'livreur');

    INSERT INTO public.agent_status (agent_id, is_online)
    VALUES (target_agent_id, next_status IN ('active', 'busy'))
    ON CONFLICT (agent_id) DO UPDATE
    SET is_online = excluded.is_online, updated_at = now();

    RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.manager_save_system_config(
    config_key text,
    config_value jsonb
)
RETURNS json AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type IN ('manager', 'admin')
    ) THEN
        RETURN json_build_object('success', false, 'message', 'Action non autorisee');
    END IF;

    INSERT INTO public.system_config (key, value, updated_at)
    VALUES (config_key, config_value, now())
    ON CONFLICT (key) DO UPDATE
    SET value = excluded.value, updated_at = now();

    RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.admin_save_system_config(
    config_key text,
    config_value jsonb
)
RETURNS json AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type = 'admin'
    ) THEN
        RETURN json_build_object('success', false, 'message', 'Action non autorisee');
    END IF;

    INSERT INTO public.system_config (key, value, updated_at)
    VALUES (config_key, config_value, now())
    ON CONFLICT (key) DO UPDATE
    SET value = excluded.value, updated_at = now();

    INSERT INTO public.admin_audit_logs (admin_id, log_type, action, actor_name, metadata)
    VALUES (auth.uid(), 'system', 'Configuration système modifiée', 'Admin', jsonb_build_object('key', config_key));

    RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.admin_revoke_user_access(
    target_user_id uuid
)
RETURNS json AS $$
DECLARE
    target_name text;
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND user_type = 'admin'
    ) THEN
        RETURN json_build_object('success', false, 'message', 'Action non autorisee');
    END IF;

    SELECT full_name INTO target_name
    FROM public.profiles
    WHERE id = target_user_id;

    UPDATE public.profiles
    SET
        account_status = 'suspended',
        is_online = false
    WHERE id = target_user_id
      AND user_type IN ('manager', 'agent', 'driver', 'livreur');

    INSERT INTO public.admin_audit_logs (admin_id, log_type, action, actor_name, target_name, metadata)
    VALUES (auth.uid(), 'user', 'Accès utilisateur révoqué', 'Admin', target_name, jsonb_build_object('target_user_id', target_user_id));

    RETURN json_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 9. AUTOMATION DU SOLDE (WALLET)
-- Fonction pour mettre à jour le solde du profil lors d'une transaction
CREATE OR REPLACE FUNCTION public.sync_wallet_balance()
RETURNS TRIGGER AS $$
DECLARE
    old_delta decimal(12,2) := 0;
    new_delta decimal(12,2) := 0;
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.status = 'completed' THEN
            new_delta := CASE
                WHEN NEW.type IN ('deposit', 'bonus', 'refund') THEN NEW.amount
                WHEN NEW.type IN ('withdrawal', 'payment') THEN -NEW.amount
                ELSE 0
            END;
        END IF;
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status = 'completed' THEN
            old_delta := CASE
                WHEN OLD.type IN ('deposit', 'bonus', 'refund') THEN OLD.amount
                WHEN OLD.type IN ('withdrawal', 'payment') THEN -OLD.amount
                ELSE 0
            END;
        END IF;
        IF NEW.status = 'completed' THEN
            new_delta := CASE
                WHEN NEW.type IN ('deposit', 'bonus', 'refund') THEN NEW.amount
                WHEN NEW.type IN ('withdrawal', 'payment') THEN -NEW.amount
                ELSE 0
            END;
        END IF;
    END IF;

    IF (new_delta - old_delta) <> 0 THEN
        UPDATE public.profiles
        SET balance = balance + (new_delta - old_delta)
        WHERE id = NEW.user_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_wallet_transaction_completed ON public.wallet_transactions;
CREATE TRIGGER on_wallet_transaction_completed
    AFTER INSERT OR UPDATE ON public.wallet_transactions
    FOR EACH ROW EXECUTE PROCEDURE public.sync_wallet_balance();

-- 10. PROTECTION DES COLONNES SENSIBLES (RLS HARDENING)
-- Empêcher les utilisateurs de modifier leur propre solde ou rôle directement
CREATE OR REPLACE FUNCTION public.protect_sensitive_profile_columns()
RETURNS TRIGGER AS $$
BEGIN
    -- Si l'utilisateur n'est pas un admin, on refuse les changements sur balance, role, user_type
    IF (SELECT user_type FROM public.profiles WHERE id = auth.uid()) != 'admin' THEN
        IF (NEW.balance IS DISTINCT FROM OLD.balance) THEN
            NEW.balance := OLD.balance; -- On ignore le changement
        END IF;
        IF (NEW.user_type IS DISTINCT FROM OLD.user_type) THEN
            NEW.user_type := OLD.user_type; -- On ignore le changement
        END IF;
        IF (NEW.role IS DISTINCT FROM OLD.role) THEN
            NEW.role := OLD.role; -- On ignore le changement
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_profile_update_security ON public.profiles;
CREATE TRIGGER on_profile_update_security
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE PROCEDURE public.protect_sensitive_profile_columns();

-- 11. DÉCLENCHEURS DE CRÉATION AUTOMATIQUE (AUTH)
-- Indispensable pour que chaque nouvel utilisateur possède un profil
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 12. PERMISSIONS (GRANTS)
-- Nécessaire pour que les utilisateurs authentifiés et anonymes puissent interagir avec le schéma public
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated, service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM anon;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM authenticated;
GRANT EXECUTE ON FUNCTION public.get_current_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.accept_order_v2(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.manager_finalize_user_creation(uuid, text, text, text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.manager_set_agent_status(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.manager_save_system_config(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_save_system_config(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_revoke_user_access(uuid) TO authenticated;

-- 13. INDEX DE PERFORMANCE ADDITIONNELS (GÉOLOCALISATION)
CREATE INDEX IF NOT EXISTS idx_agent_locations_geom ON public.agent_locations(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

INSERT INTO public.system_config (key, value)
VALUES
    ('commission_rate', '30'),
    ('referral_bonus', '500'),
    ('is_service_open', 'true'),
    ('is_api_enabled', 'true'),
    ('is_mobile_money_enabled', 'true'),
    ('is_cash_enabled', 'true'),
    ('app_services', '[]'),
    ('app_promos', '[]')
ON CONFLICT (key) DO NOTHING;

-- FIN DU SCRIPT (IDÉAL)

-- 14. OPTIMISATION : ATOMIC PROFILE RETRIEVAL (Protocol Kenzo)
CREATE OR REPLACE FUNCTION public.get_current_profile()
RETURNS json AS $$
DECLARE
    profile_data record;
    user_email text;
BEGIN
    SELECT email INTO user_email FROM auth.users WHERE id = auth.uid();
    
    SELECT * INTO profile_data FROM public.profiles WHERE id = auth.uid();
    
    IF profile_data.id IS NULL THEN
        RETURN json_build_object(
            'id', auth.uid(),
            'email', user_email,
            'role', 'client',
            'is_new', true
        );
    END IF;

    RETURN json_build_object(
        'id', profile_data.id,
        'email', user_email,
        'full_name', profile_data.full_name,
        'display_id', profile_data.display_id,
        'role', profile_data.user_type,
        'balance', profile_data.balance,
        'avatar_url', profile_data.avatar_url,
        'city', profile_data.city,
        'country', profile_data.country,
        'gender', profile_data.gender,
        'ifu', profile_data.ifu,
        'is_new', false
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.get_current_profile() TO authenticated;

-- 23. Agent location history for tracking trail
CREATE TABLE IF NOT EXISTS public.agent_location_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    heading double precision,
    recorded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agent_location_history_agent_id
    ON public.agent_location_history (agent_id, recorded_at DESC);

-- Auto-insert into history on agent_locations update
CREATE OR REPLACE FUNCTION public.fn_log_agent_location()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.agent_location_history (agent_id, latitude, longitude, heading, recorded_at)
    VALUES (NEW.agent_id, NEW.latitude, NEW.longitude, NEW.heading, COALESCE(NEW.updated_at, now()));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_log_agent_location ON public.agent_locations;
CREATE TRIGGER trg_log_agent_location
    AFTER INSERT OR UPDATE ON public.agent_locations
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_log_agent_location();
