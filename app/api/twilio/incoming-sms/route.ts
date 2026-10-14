import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
  try {
    let fromNumber = '+15555555555';
    let messageBody = 'Inbound inquiry';

    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      const body = await request.json();
      fromNumber = body.From || body.from || fromNumber;
      messageBody = body.Body || body.body || messageBody;
    } else {
      const text = await request.text();
      const params = new URLSearchParams(text);
      fromNumber = params.get('From') || fromNumber;
      messageBody = params.get('Body') || messageBody;
    }

    const isEmergency = messageBody.toLowerCase().includes('emergency') || 
                        messageBody.toLowerCase().includes('leak') || 
                        messageBody.toLowerCase().includes('burst');

    // Fetch the first registered company settings user to map single-number test webhooks
    const { data: settingsData } = await supabase
      .from('company_settings')
      .select('user_id')
      .limit(1)
      .single();

    const { error } = await supabase.from('leads').insert([
      {
        user_id: settingsData?.user_id || null,
        caller_phone: fromNumber,
        caller_name: 'Inbound Caller',
        issue: messageBody,
        urgency: isEmergency ? 'emergency' : 'standard',
        status: 'new'
      }
    ]);

    if (error) {
      console.error("Supabase Database Insert Error:", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Lead captured successfully." });
  } catch (err: any) {
    console.error("Server Exception:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}