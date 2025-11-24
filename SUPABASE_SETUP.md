# Supabase Setup Guide

This guide will help you set up Supabase authentication and database for your Multi-Tenant SaaS application.

## 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up or log in
2. Click "New Project"
3. Fill in your project details:
   - Name: `sellbychat-ai` (or your preferred name)
   - Database Password: Choose a strong password
   - Region: Select the region closest to your users
4. Click "Create new project" and wait for it to initialize

## 2. Get Your API Keys

1. In your Supabase project dashboard, go to **Settings** > **API**
2. You'll find two important values:
   - **Project URL**: Copy this value
   - **anon/public key**: Copy this value

3. Create a `.env` file in your project root:
   ```bash
   cp .env.example .env
   ```

4. Add your Supabase credentials to `.env`:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## 3. Create Database Tables

Go to **SQL Editor** in your Supabase dashboard and run the following SQL:

### Create Clients Table

```sql
-- Create clients table
CREATE TABLE clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  ghl_location_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'onboarding')),
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to read all clients
CREATE POLICY "Allow authenticated users to read clients"
  ON clients FOR SELECT
  TO authenticated
  USING (true);

-- Create policy to allow authenticated users to insert clients
CREATE POLICY "Allow authenticated users to insert clients"
  ON clients FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policy to allow authenticated users to update clients
CREATE POLICY "Allow authenticated users to update clients"
  ON clients FOR UPDATE
  TO authenticated
  USING (true);
```

### Create Leads Table

```sql
-- Create leads table
CREATE TABLE leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  ghl_contact_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  source_type TEXT NOT NULL,
  current_stage TEXT NOT NULL,
  stage_order INTEGER NOT NULL,
  has_replied BOOLEAN DEFAULT false,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(client_id, ghl_contact_id)
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated users to read leads
CREATE POLICY "Allow authenticated users to read leads"
  ON leads FOR SELECT
  TO authenticated
  USING (true);

-- Create policy to allow authenticated users to insert leads
CREATE POLICY "Allow authenticated users to insert leads"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policy to allow authenticated users to update leads
CREATE POLICY "Allow authenticated users to update leads"
  ON leads FOR UPDATE
  TO authenticated
  USING (true);

-- Create index for faster queries by client_id
CREATE INDEX idx_leads_client_id ON leads(client_id);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
```

### Create Updated At Trigger

```sql
-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to clients table
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## 4. Set Up Authentication

### Enable Email Auth

1. Go to **Authentication** > **Providers** in your Supabase dashboard
2. Make sure **Email** is enabled (it should be by default)
3. Configure email templates if needed under **Authentication** > **Email Templates**

### Create Your First User

1. Go to **Authentication** > **Users**
2. Click "Add user" > "Create new user"
3. Enter an email and password
4. Click "Create user"

This will be your agency admin account for logging in.

## 5. Test the Setup

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:5173/login`

3. Log in with the email and password you created in step 4

4. You should be redirected to the Agency Dashboard at `/agency`

5. Click "Add Client" to create your first client

## 6. Security Notes

### Row Level Security (RLS)

The policies created above are basic and allow all authenticated users to access all data. For production, you may want to implement more granular policies based on your needs.

For example, you could:
- Create a `user_clients` junction table to limit which clients each user can access
- Add a `user_id` column to the clients table
- Implement role-based access control (RBAC)

### Multi-Tenancy Verification

**CRITICAL**: Every query that fetches client-specific data MUST include `.eq('client_id', clientId)` to ensure proper data isolation between clients.

The refactored code already includes this filter in:
- `DashboardView.tsx` - Line 46-50: Fetching leads filtered by client_id

As you add more features, always remember to filter by `client_id` when querying client-specific data.

## 7. Additional Configuration (Optional)

### Email Confirmation

By default, Supabase requires email confirmation for new users. To disable this for development:

1. Go to **Authentication** > **Providers** > **Email**
2. Toggle off "Confirm email"
3. Click "Save"

### Custom Domains and SMTP

For production, you'll want to:
1. Set up a custom SMTP server for emails
2. Configure a custom domain
3. Set up proper email templates

See Supabase docs for more details: https://supabase.com/docs/guides/auth

## Troubleshooting

### "Missing Supabase environment variables" Error

Make sure you've created a `.env` file with the correct values. Restart your dev server after creating/modifying the `.env` file.

### Authentication Not Working

1. Check that your Supabase URL and anon key are correct
2. Verify that email authentication is enabled in Supabase
3. Check the browser console for error messages

### Can't See Clients/Leads

1. Make sure Row Level Security policies are created
2. Verify you're logged in as an authenticated user
3. Check the browser console and Supabase logs for errors

## Next Steps

- Add more tables as needed for your application
- Implement real-time subscriptions for live updates
- Add file upload functionality with Supabase Storage
- Set up proper production authentication policies
- Configure webhooks for GoHighLevel integration
