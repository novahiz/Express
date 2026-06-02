# OM Express — API Documentation

## Supabase RPC Functions

### Authentication

#### `get_current_profile()`
Récupère le profil complet de l'utilisateur authentifié.
```sql
RETURNS TABLE (
  id uuid, display_id text, full_name text, phone text,
  role user_type, user_type user_type, balance numeric,
  city text, country text, avatar_url text, ifu text, gender text
)
```

### Orders

#### `accept_order_v2(target_order_id uuid, target_agent_id uuid)`
Un agent accepte une commande en attente.
```sql
RETURNS JSON { success: boolean, message: text }
-- Vérifie: commande exists, status='pending', agent available
-- Met à jour: orders.status='assigned', orders.agent_id
```

### Admin

#### `admin_revoke_user_access(target_user_id uuid)`
Révoque l'accès d'un utilisateur (suspend son compte).
```sql
RETURNS JSON { success: boolean, message: text }
-- Met à jour: profiles.account_status='suspended'
```

#### `admin_save_system_config(config_key text, config_value text)`
Sauvegarde une configuration système.
```sql
RETURNS JSON { success: boolean }
-- Upsert dans system_config table
```

### Manager

#### `manager_finalize_user_creation(target_user_id uuid, target_full_name text, target_phone text, target_role text, target_city text, target_gender text, target_vehicle_type text, target_ifu text)`
Finalise la création d'un utilisateur initiée par un manager.
```sql
RETURNS JSON { success: boolean, message: text }
-- Met à jour: profiles avec les champs fournis
-- Assigne: managed_by = current_user_id
```

#### `manager_set_agent_status(target_agent_id uuid, next_status text)`
Change le statut d'un agent géré.
```sql
RETURNS JSON { success: boolean, message: text }
-- Statuts: 'active', 'busy', 'offline', 'suspended'
-- Vérifie: agent managed_by current_user
```

#### `manager_save_system_config(config_key text, config_value text)`
Sauvegarde une configuration (limité aux clés manager).
```sql
RETURNS JSON { success: boolean }
-- Clés autorisées: commission_rate, referral_bonus, is_service_open, is_mobile_money_enabled
```

## Tables Principales

| Table | Description |
|-------|-------------|
| `profiles` | Profils utilisateurs (multi-rôles) |
| `orders` | Commandes de livraison |
| `order_tracking` | Historique des étapes de livraison |
| `agent_locations` | Position GPS temps réel des coursiers |
| `agent_location_history` | Historique des positions GPS |
| `agent_notifications` | Notifications des coursiers |
| `agent_status` | Statut en ligne/hors ligne |
| `agent_chat_messages` | Messages chat agent-client |
| `wallet_transactions` | Transactions portefeuille |
| `system_config` | Configuration système |
| `hubs` | Hubs de livraison |
| `enterprise_team_members` | Membres équipe entreprise |
| `enterprise_documents` | Documents entreprise |
| `enterprise_pickup_schedules` | Planning de collecte |
| `enterprise_order_templates` | Modèles de commande |
| `manager_disputes` | Litiges manager |
| `admin_audit_logs` | Logs d'audit admin |

## Storage Buckets

| Bucket | Description | Policies |
|--------|-------------|----------|
| `avatars` | Photos de profil | Public read, authenticated upload/update/delete (собствен folder) |

## Realtime Channels

| Canal | Table | Événements |
|-------|-------|------------|
| `realtime-agent-tracking` | `agent_locations` | INSERT, UPDATE, DELETE |
| `agent-location-{agent_id}` | `agent_locations` | UPDATE (filtered) |
| `user-orders-{user_id}` | `orders` | ALL (filtered by user_id) |
