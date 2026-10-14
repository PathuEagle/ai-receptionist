import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import twilio from 'twilio';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

export async function POST(req: Request) {
  try {
    // Twilio sends data as form-url-encoded, not JSON
    const formData = await req.formData();
    const callerPhone = formData.get('From')?.toString() || '';
    const calledNumber = formData.get('To')?.toString() || '';
    const callStatus = formData.get('CallStatus')?.toString() || ''; // ringing, completed, no-answer, busy

    // 1. Find which contractor owns this Twilio number in your database
    const { data: settings } = await supabase
      .from('company_settings')
      .select('user_id, company_name, ai_name, base_dispatch_fee')
      .eq('twilio_phone_number', calledNumber)
      .single();

    if (!settings) {
      return new NextResponse('<Response><Say>Account not found.</Say></Response>', {
        headers: { 'Content-Type': 'text/xml' },
      });
    }

    // 2. If the call was missed, busy, or went to voicemail
    if (['no-answer', 'busy', 'canceled'].includes(callStatus)) {
      
      // Automatically insert the lead into the contractor's CRM pipeline
      await supabase.from('leads').insert([
        {
          user_id: settings.user_id,
          caller_name: 'Missed Call Caller',
          caller_phone: callerPhone,
          issue: 'Inbound phone call went unanswered. Automated recovery triggered.',
          urgency: 'standard',
          status: 'new'
        }
      ]);

      // 3. Trigger Gemini or send an instant automated text back via Twilio
      const autoText = `Hi! This is ${settings.ai_name || 'Support'} with ${settings.company_name || 'our team'}. Sorry we missed your call! What's going on at the property?`;

      if (process.env.TWILIO_PHONE_NUMBER) {
        await client.messages.create({
          body: autoText,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: callerPhone,
        });
      }
    }

    // Respond to Twilio with standard TwiML (Tell Twilio to hang up or take voicemail)
    const twiml = `<Response><Voicemail/></Response>`;
    return new NextResponse(twiml, {
      headers: { 'Content-Type': 'text/xml' },
    });

  } catch (error: any) {
    console.error('Twilio Webhook Error:', error);
    return new NextResponse('<Response><Say>An error occurred.</Say></Response>', {
      status: 500,
      headers: { 'Content-Type': 'text/xml' },
    });
  }
}