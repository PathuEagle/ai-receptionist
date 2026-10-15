import { NextResponse } from 'next/server';
import Telnyx from 'telnyx';

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });

export async function POST(request) {
  try {
    const body = await request.json();
    const event = body.data;

    // When a call starts ringing, answer it
    if (event?.event_type === 'call.initiated') {
      const callControlId = event.payload.call_control_id;

      // Answer the call
      await telnyxClient.calls.actions.answer(callControlId);

      // Speak a greeting back to the caller
      await telnyxClient.calls.actions.speak(callControlId, {
        payload: "Hello! Thank you for calling. Please describe how we can help you today, and we'll text you right back.",
        voice: 'female',
        language: 'en-US'
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Voice Webhook Error:", err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}