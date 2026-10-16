import { NextResponse } from 'next/server';
import Telnyx from 'telnyx';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request) {
  try {
    const body = await request.json();
    const event = body.data;
    const eventType = event?.event_type;
    const callControlId = event?.payload?.call_control_id;
    const businessPhoneNumber = event?.payload?.to;

    const supabase = createClient(
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // 1. Look up company settings for true multi-tenant branding
    let companyName = "our service team";
    let ownerPhone = null;
    let bookingUrl = "https://cal.com";

    if (businessPhoneNumber) {
      try {
        const { data: companyData } = await supabase
          .from('company_settings')
          .select('*')
          .eq('phone_number', businessPhoneNumber)
          .single();

        if (companyData) {
          companyName = companyData.company_name || companyName;
          ownerPhone = companyData.owner_phone || null;
          bookingUrl = companyData.booking_url || bookingUrl;
        }
      } catch (dbErr) {
        console.warn("Company lookup skipped:", dbErr?.message || dbErr);
      }
    }

    // 2. Answer with a professional receptionist greeting
    if (eventType === 'call.initiated') {
      await telnyxClient.calls.actions.answer(callControlId);

      try {
        await telnyxClient.calls.actions.gatherUsingAI(callControlId, {
          greeting: `Thank you for calling ${companyName}. This is Ruth. Go ahead and describe the service or repair you need help with today.`,
          voice: 'AWS.Polly.Ruth-Neural',
          user_response_timeout_ms: 8000,
          gather_ended_speech: `Got it, thank you. I've noted down your details and will have our dispatch team review this right away.`,
          parameters: {
            type: "object",
            properties: {
              service_issue: {
                type: "string",
                description: "The service problem or repair described by the caller"
              }
            },
            required: ["service_issue"]
          }
        });
      } catch (aiGatherErr) {
        console.error("gatherUsingAI fallback trigger:", aiGatherErr?.message || aiGatherErr);
        await telnyxClient.calls.actions.speak(callControlId, {
          payload: `Thank you for calling ${companyName}. Please describe your service request after the tone.`,
          voice: 'AWS.Polly.Ruth-Neural',
          language: 'en-US'
        });
      }
    }

    // 3. User finishes speaking -> Natural gemini-3.1-flash-lite conversational response
    if (eventType === 'call.ai_gather.ended' || eventType === 'call.gather.ended') {
      const transcript = event.payload?.result?.service_issue || 
                         event.payload?.speech?.transcription || 
                         event.payload?.digits;

      console.log("Gather transcript captured:", transcript);

      if (transcript) {
        try {
          const humanPrompt = `You are Ruth, a warm, professional, and empathetic phone receptionist for ${companyName}.
The caller just said: "${transcript}".

Guidelines:
- Reply in 1 or 2 short, natural sentences.
- Speak conversationally (e.g., "I can definitely help with that...", "Got it, let me make sure our team gets right on that...").
- Acknowledge their issue directly, reassure them that dispatch has been notified, and let them know you are texting them our online scheduling link.`;

          const geminiResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: humanPrompt,
          });

          const replyText = geminiResponse?.text || `Got it, I completely understand. We've logged this for ${companyName} and just texted you our scheduling link to lock in your time!`;

          await telnyxClient.calls.actions.speak(callControlId, {
            payload: replyText,
            voice: 'AWS.Polly.Ruth-Neural',
            language: 'en-US',
          });
        } catch (geminiErr) {
          console.error("Gemini 3.1 Flash-Lite generation error:", geminiErr?.message || geminiErr);
          await telnyxClient.calls.actions.speak(callControlId, {
            payload: `Thank you. We have logged your request for ${companyName} and sent a booking link straight to your phone.`,
            voice: 'AWS.Polly.Ruth-Neural',
            language: 'en-US',
          });
        }
      }
    }

    // 4. Call ended -> Extract triage data using gemini-3.1-flash-lite and dispatch real client SMS
    if (eventType === 'call.hangup' || eventType === 'call.ended') {
      const customerPhoneNumber = event.payload?.from;
      const transcript = event.payload?.result?.service_issue || 
                         event.payload?.recording_url || 
                         "Inbound service call completed.";

      if (customerPhoneNumber && businessPhoneNumber) {
        let callData = {
          customer_name: "Valued Customer",
          location: "Not specified",
          query_issue: "General Service Request",
          content_summary: transcript,
          triage_priority: "Medium"
        };

        try {
          const extractionPrompt = `Analyze this service call transcript and extract into valid JSON with keys: customer_name (or null), location (or null), query_issue, content_summary, and triage_priority (Low, Medium, High, or Emergency). Transcript: "${transcript}"`;

          const extractionResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: extractionPrompt,
            config: { responseMimeType: "application/json" }
          });

          if (extractionResponse?.text) {
            callData = JSON.parse(extractionResponse.text);
          }
        } catch (e) {
          console.warn("Using default call data fallback:", e?.message || e);
        }

        // Insert into Supabase call_logs
        try {
          await supabase.from('call_logs').insert([
            {
              company_phone: businessPhoneNumber,
              customer_phone: customerPhoneNumber,
              customer_name: callData.customer_name,
              location: callData.location,
              query_issue: callData.query_issue,
              content_summary: callData.content_summary,
              triage_priority: callData.triage_priority
            }
          ]);
        } catch (dbErr) {
          console.error("Supabase write failed:", dbErr?.message || dbErr);
        }

        // Send a clean, professional customer text message with their booking link
        const customerSmsText = `Thanks for calling ${companyName}! We received your request regarding: "${callData.content_summary}". 

You can pick a convenient appointment time directly on our calendar here: ${bookingUrl}`;

        try {
          await telnyxClient.messages.create({
            from: businessPhoneNumber,
            to: customerPhoneNumber,
            text: customerSmsText,
          });
        } catch (smsErr) {
          console.error("Telnyx Customer SMS error:", smsErr?.message || smsErr);
        }

        // Owner alert SMS for high priority or emergency calls
        if ((callData.triage_priority === 'Emergency' || callData.triage_priority === 'High') && ownerPhone) {
          try {
            await telnyxClient.messages.create({
              from: businessPhoneNumber,
              to: ownerPhone,
              text: `🚨 URGENT SERVICE ALERT (${callData.triage_priority}): New call for ${companyName} from ${customerPhoneNumber}. Issue: ${callData.content_summary}.`,
            });
          } catch (ownerSmsErr) {
            console.error("Telnyx Owner Alert SMS error:", ownerSmsErr?.message || ownerSmsErr);
          }
        }
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Voice Webhook Critical Error:", err?.message || err);
    return NextResponse.json({ success: false, error: err?.message || err }, { status: 200 });
  }
}