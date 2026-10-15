import DashboardClient from './DashboardClient';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function DashboardPage() {
  const cookieStore = cookies(); // Force dynamic rendering

  // 1. Get the current user session (using cookie-based auth or headers if applicable)
  // Note: Depending on your auth setup, you can also use supabase.auth.getUser()
  const { data: { session } } = await supabase.auth.getSession();

  // If you are using cookies/server helpers or need to redirect unauthenticated users:
  // (Uncomment if you want to enforce login guards here)
  /*
  if (!session) {
    redirect('/login');
  }
  */
  const userId = session?.user?.id;

  // 2. Fetch company settings for this specific user to find their assigned phone number
  let companySettings = null;
  let businessPhone = null;

  if (userId) {
    const { data: settingsData } = await supabase
      .from('company_settings')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    companySettings = settingsData;
    businessPhone = settingsData?.phone_number;
  }

  // 3. Fetch call logs filtered exclusively for this business's phone number
  let callQuery = supabase
    .from('call_logs')
    .select('*')
    .order('created_at', { ascending: false });

  if (businessPhone) {
    callQuery = callQuery.eq('company_phone', businessPhone);
  }

  const { data: realCalls, error } = await callQuery;

  if (error) {
    console.error("Error fetching call logs:", error.message);
  }

  const displayLeads: any[] = [];
  const mockCalls: any[] = realCalls || [];

  return (
    <DashboardClient 
      initialLeads={displayLeads} 
      initialCalls={mockCalls} 
      userSettings={companySettings} 
    />
  );
}