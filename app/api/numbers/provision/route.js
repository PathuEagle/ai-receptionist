
import { NextResponse } from 'next/server';
import Telnyx from 'telnyx';
import { createClient } from '@supabase/supabase-js';

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });

export async function POST(request) {
  try {
    const { userId, areaCode = '301', tier = 'starter' } = await request.json();

    if (!userId) {
      return NextResponse.json({ success: false, error: 'Missing userId' }, { status: 400 });
    }

    const supabase = createClient(
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // 1. Search for available local phone numbers in Telnyx
    const availableNumbers = await telnyxClient.availablePhoneNumbers.list({
      filter: {
        national_destination_code: areaCode,
        features: ['sms'],
      },
      page: { size: 1 }
    });

    if (!availableNumbers.data || availableNumbers.data.length === 0) {
      return NextResponse.json({ success: false, error: 'No phone numbers available for this area code.' }, { status: 404 });
    }

    const phoneNumberToBuy = availableNumbers.data[0].phone_number;

    // 2. Purchase the number via Telnyx
    const orderedNumber = await telnyxClient.phoneNumbers.create({
      phone_number: phoneNumberToBuy,
    });

    const phoneId = orderedNumber.data.id;
    const isFullVoice = tier === 'pro' || tier === 'elite';

    // 3. Configure routing based on tier
    if (isFullVoice) {
      // Pro/Elite: Attach to Call Control application for 24/7 AI Voice + SMS
      await telnyxClient.phoneNumbers.update(phoneId, {
        connection_id: process.env.TELNYX_CONNECTION_ID, // Your Call Control Application ID
        messaging_profile_id: process.env.TELNYX_MESSAGING_PROFILE_ID,
      });
    } else {
      // Starter ($97/mo): SMS-Only (No voice connection assigned)
      await telnyxClient.phoneNumbers.update(phoneId, {
        messaging_profile_id: process.env.TELNYX_MESSAGING_PROFILE_ID,
      });
    }

    // 4. Save to Supabase company_settings
    const { error: dbErr } = await supabase
      .from('company_settings')
      .update({
        phone_number: phoneNumberToBuy,
        telnyx_phone_id: phoneId,
        phone_type: isFullVoice ? 'full_voice' : 'sms_only',
        subscription_tier: tier
      })
      .eq('user_id', userId);

    if (dbErr) throw dbErr;

    return NextResponse.json({ 
      success: true, 
      phoneNumber: phoneNumberToBuy, 
      phoneType: isFullVoice ? 'full_voice' : 'sms_only' 
    });
  } catch (err) {
    console.error('Provisioning Error:', err);
    return NextResponse.json({ success: false, error: err?.message || err }, { status: 500 });
  }
}