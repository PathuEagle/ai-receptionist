import DashboardClient from './DashboardClient';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function DashboardPage() {
  await cookies(); // Force dynamic rendering

  // For server-side rendering, we pass empty initial leads and let 
  // the client-side DashboardClient component fetch the authenticated user's specific leads securely.
  const displayLeads: any[] = [];
  const mockCalls: any[] = [];

  return <DashboardClient initialLeads={displayLeads} initialCalls={mockCalls} userSettings={null} />;
}