import { NextResponse } from 'next/server';
import twilio from 'twilio';
import { formatToE164US } from '@/utils/phone';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

export async function POST(request: Request) {
  try {
    const { to, message } = await request.json();

    if (!to || !message) {
      return NextResponse.json({ error: 'Missing "to" phone number or message content.' }, { status: 400 });
    }

    // Enforce strict E.164 US (+1) formatting
    const formattedToPhone = formatToE164US(to);

    const response = await client.messages.create({
      body: message,
      from: twilioPhone,
      to: formattedToPhone,
    });

    return NextResponse.json({ success: true, sid: response.sid });
  } catch (error: any) {
    console.error("Twilio SMS Error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}