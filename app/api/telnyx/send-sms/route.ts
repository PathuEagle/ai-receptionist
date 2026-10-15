import { NextResponse } from 'next/server';
import Telnyx from 'telnyx'; // Notice the capital 'T' here
import { formatToE164US } from '@/utils/phone';

// Notice we use 'new Telnyx({ apiKey: ... })' here
const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });
const defaultTelnyxPhone = process.env.TELNYX_PHONE_NUMBER || '';

export async function POST(request: Request) {
  try {
    const { to, message } = await request.json();

    if (!to || !message) {
      return NextResponse.json({ error: 'Missing "to" phone number or message content.' }, { status: 400 });
    }

    // Enforce strict E.164 US (+1) formatting using your existing utility
    const formattedToPhone = formatToE164US(to);

    const response = await telnyxClient.messages.send({
      text: message, // Telnyx uses 'text' instead of Twilio's 'body'
      from: defaultTelnyxPhone,
      to: formattedToPhone,
    });

    // Telnyx stores response metadata inside a data object
    return NextResponse.json({ success: true, id: response.data?.id });
  } catch (error: any) {
    console.error("Telnyx SMS Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}