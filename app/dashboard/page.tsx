import DashboardClient from './DashboardClient';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function DashboardPage() {
  // Force dynamic rendering on each request (await compatible with Next 14 & 15)
  await cookies();

  // 1. Get session if available
  const { data: { session } } = await supabase.auth.getSession();
  const userId = session?.user?.id;

  let companySettings = null;
  let businessPhone: string | null = null;

  // 2. Fetch company settings for user, with fallback to active demo number
  if (userId) {
    const { data: userSettings } = await supabase
      .from('company_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (userSettings) {
      companySettings = userSettings;
      businessPhone = userSettings.phone_number;
    }
  }

  // Fallback to active registered line if no session-linked record exists
  if (!companySettings) {
    const { data: defaultSettings } = await supabase
      .from('company_settings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    companySettings = defaultSettings || null;
    businessPhone = defaultSettings?.phone_number || '+13019006449';
  }

  // 3. Fetch call logs from Supabase
  let callQuery = supabase
    .from('call_logs')
    .select('*')
    .order('created_at', { ascending: false });

  if (businessPhone) {
    callQuery = callQuery.eq('company_phone', businessPhone);
  }

  const { data: realCalls, error } = await callQuery;

  if (error) {
    console.error('Error fetching call logs:', error.message);
  }

  const calls = realCalls || [];

  // 4. Transform call_logs into the leads pipeline objects expected by DashboardClient
  const displayLeads = calls.map((call: any) => ({
    id: call.id,
    name: call.customer_name && call.customer_name !== 'Caller' ? call.customer_name : 'Inbound Lead',
    customer_name: call.customer_name || 'Inbound Lead',
    phone: call.customer_phone,
    customer_phone: call.customer_phone,
    service_issue: call.query_issue || call.content_summary || 'Service Inquiry',
    query_issue: call.query_issue || 'Service Inquiry',
    content_summary: call.content_summary || 'Call logged via AI receptionist.',
    summary: call.content_summary || 'Call logged via AI receptionist.',
    priority: call.triage_priority || 'Routine',
    triage_priority: call.triage_priority || 'Routine',
    location: call.location || 'Not specified',
    created_at: call.created_at,
    status: (call.triage_priority === 'Emergency' || call.triage_priority === 'High') ? 'Urgent' : 'New'
  }));

  return (
    <DashboardClient 
      initialLeads={displayLeads} 
      initialCalls={calls} 
      userSettings={companySettings} 
    />
  );
}