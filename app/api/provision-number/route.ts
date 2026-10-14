import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import twilio from 'twilio';

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || '', process.env.SUPABASE_SERVICE_ROLE_KEY || '');

export async function POST(request: Request) {
  try {
    const { userId, areaCode } = await request.json(); // e.g., areaCode = '703'

    // 1. Search for available local phone numbers in the DMV area
    const availableNumbers = await twilioClient.availablePhoneNumbers('US')
      .local
      .list({ areaCode: areaCode || 202, limit: 1 });

    if (!availableNumbers.length) {
      return NextResponse.json({ error: 'No available numbers found in this area code.' }, { status: 404 });
    }

    const numberToBuy = availableNumbers[0].phoneNumber;

    // 2. Purchase the phone number and automatically point its SMS webhook to your app
    const purchasedNumber = await twilioClient.incomingPhoneNumbers.create({
      phoneNumber: numberToBuy,
      smsUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/incoming-sms`,
      smsMethod: 'POST'
    });

    // 3. Save the assigned phone number to the contractor's company settings in Supabase
    await supabase
      .from('company_settings')
      .update({ 
        twilio_phone_number: purchasedNumber.phoneNumber,
        twilio_sid: purchasedNumber.sid 
      })
      .eq('user_id', userId);

    return NextResponse.json({ success: true, phoneNumber: purchasedNumber.phoneNumber });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}