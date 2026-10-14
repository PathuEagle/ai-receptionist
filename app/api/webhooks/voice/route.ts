import { NextResponse } from 'next/server';
import { supabaseAdmin } from '../../../../lib/supabaseAdmin';

export async function POST(req: Request) {
  try {
    const payload = await req.json();

    // 1. Parse incoming AI voice data
    const providerCallId = payload.call_id || 'demo-call-' + Date.now();
    const callerNumber = payload.caller_number || '+15550000000';
    const summary = payload.summary || 'A test call summary.';
    const isEmergency = summary.toLowerCase().includes('emergency');
    const issue = payload.issue || 'General Inquiry';

    // 2. Find the demo business we seeded earlier
    const { data: businesses } = await supabaseAdmin.from('businesses').select('id').limit(1);
    const businessId = businesses?.[0]?.id;

    if (!businessId) {
      return NextResponse.json({ error: 'No businesses found' }, { status: 400 });
    }

    // 3. Save the Call Record
    const { data: callRecord, error: callError } = await supabaseAdmin
      .from('calls')
      .insert({
        business_id: businessId,
        provider_call_id: providerCallId,
        caller_number: callerNumber,
        started_at: new Date().toISOString(),
        summary: summary,
        raw_payload: payload,
        is_emergency: isEmergency
      })
      .select()
      .single();

    if (callError) throw callError;

    // 4. Save the Lead Record
    const { error: leadError } = await supabaseAdmin
      .from('leads')
      .insert({
        business_id: businessId,
        call_id: callRecord.id,
        caller_phone: callerNumber,
        issue: issue,
        caller_name: payload.caller_name || 'New Webhook Lead',
        urgency: isEmergency ? 'emergency' : 'flexible'
      });

    if (leadError) throw leadError;

    return NextResponse.json({ success: true, callId: callRecord.id });
  } catch (error: any) {
    console.error('Webhook Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}