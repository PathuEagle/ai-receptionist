import DashboardClient from './DashboardClient';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default async function DashboardPage() {
  await cookies(); // Force dynamic rendering

  // Fetch live leads securely
  const { data: leads, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Supabase Database Error:", error.message);
  }

  const displayLeads: any[] = leads || [];
  const mockCalls: any[] = [];

  // Pass initial leads and let DashboardClient fetch the authenticated user settings safely
  return <DashboardClient initialLeads={displayLeads} initialCalls={mockCalls} userSettings={null} />;
}