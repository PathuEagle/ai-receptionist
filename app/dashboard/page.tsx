import DashboardClient from './DashboardClient';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function DashboardPage() {
  await cookies(); // Force dynamic rendering

  // Fetch real call logs from Supabase ordered by newest first
  const { data: realCalls, error } = await supabase
    .from('call_logs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching call logs:", error.message);
  }

  const displayLeads: any[] = [];
  const mockCalls: any[] = realCalls || [];

  return <DashboardClient initialLeads={displayLeads} initialCalls={mockCalls} userSettings={null} />;
}