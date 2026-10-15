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

    // 1. Look up company settings
    let companyName = "our home service team";
    let customPrompt = "You are a helpful AI receptionist for a home service business.";
    let ownerPhone = null;
    let bookingUrl = null;

    if (businessPhoneNumber) {
      try {
        const { data: companyData, error } = await supabase
          .from('company_settings')
          .select('*')
          .eq('phone_number', businessPhoneNumber)
          .single();

        if (companyData && !error) {
          companyName = companyData.company_name || companyName;
          customPrompt = companyData.ai_prompt || companyData.ai_name || customPrompt;
          ownerPhone = companyData.owner_phone || null;
          bookingUrl = companyData.booking_url || null;
        }
      } catch (dbErr) {
        console.warn("Company lookup skipped:", dbErr?.message || dbErr);
      }
    }

    // 2. Answer call and gather speech
    if (eventType === 'call.initiated') {
      await telnyxClient.calls.actions.answer(callControlId);

      // Speak greeting and listen for caller speech
      try {
        await telnyxClient.calls.actions.gatherUsingAI(callControlId, {
          greeting: `Hi there, thanks for calling ${companyName}. How can we help you out today?`,
          user_response_timeout_ms: 8000,
          gather_ended_speech: `Got it. We have logged your request and will follow up with our booking link right away.`,
          parameters: {
            type: "object",
            properties: {
              service_issue: {
                type: "string",
                description: "The issue or service request described by the caller"
              }
            },
            required: ["service_issue"]
          }
        });
      } catch (aiGatherErr) {
        console.error("gatherUsingAI fallback trigger:", aiGatherErr?.message || aiGatherErr);
        await telnyxClient.calls.actions.speak(callControlId, {
          payload: `Hi there, thanks for calling ${companyName}. How can we help you today? Please tell us after the tone.`,
          voice: 'female',
          language: 'en-US'
        });
      }
    }

    // 3. User finishes speaking -> Gemini 3.1 Flash-Lite conversational reply
    if (eventType === 'call.ai_gather.ended' || eventType === 'call.gather.ended') {
      const transcript = event.payload?.result?.service_issue || 
                         event.payload?.speech?.transcription || 
                         event.payload?.digits;

      console.log("Gather transcript captured:", transcript);

      if (transcript) {
        try {
          const geminiResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: `${customPrompt}\n\nA customer called and said: "${transcript}". Provide a short, polite, conversational response (under 2 sentences) acknowledging their issue.`,
          });

          const replyText = geminiResponse?.text || `Got it, we've noted your request for ${companyName} and someone will follow up right away.`;

          await telnyxClient.calls.actions.speak(callControlId, {
            payload: replyText,
            voice: 'female',
            language: 'en-US',
          });
        } catch (geminiErr) {
          console.error("Gemini 3.1 Flash-Lite generation error:", geminiErr?.message || geminiErr);
          await telnyxClient.calls.actions.speak(callControlId, {
            payload: `Got it. We've noted your request for ${companyName} and will follow up right away.`,
            voice: 'female',
            language: 'en-US',
          });
        }
      }
    }

    // 4. Call ended -> Extract JSON with gemini-3.1-flash-lite, insert log, and send SMS
    if (eventType === 'call.hangup' || eventType === 'call.ended') {
      const customerPhoneNumber = event.payload?.from;
      const transcript = event.payload?.recording_url || 
                         event.payload?.result?.service_issue || 
                         "Customer called regarding a service inquiry.";

      if (customerPhoneNumber && businessPhoneNumber) {
        let callData = {
          customer_name: "Caller",
          location: "Not specified",
          query_issue: "General inquiry",
          content_summary: "Customer called for assistance.",
          triage_priority: "Routine"
        };

        try {
          const extractionPrompt = `Analyze this home service call context and extract into valid JSON with keys: customer_name (or null), location (or null), query_issue, content_summary, and triage_priority (Low, Medium, High, or Emergency). Context: "${transcript}"`;

          const extractionResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: extractionPrompt,
            config: { responseMimeType: "application/json" }
          });

          if (extractionResponse?.text) {
            callData = JSON.parse(extractionResponse.text);
          }
        } catch (e) {
          console.error("JSON extraction error, proceeding with defaults:", e?.message || e);
        }

        // Insert into Supabase call_logs
        try {
          const { error: dbError } = await supabase.from('call_logs').insert([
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
          if (dbError) console.error("Supabase insert error:", dbError);
        } catch (dbErr) {
          console.error("Supabase write failed:", dbErr?.message || dbErr);
        }

        // Customer SMS confirmation
        const customerSmsText = bookingUrl
          ? `Thanks for calling ${companyName}! Summary: ${callData.content_summary}. Schedule your service visit instantly here: ${bookingUrl}`
          : `Thanks for calling ${companyName}! Summary: ${callData.content_summary} (Priority: ${callData.triage_priority}). We'll be in touch soon!`;

        try {
          await telnyxClient.messages.create({
            from: businessPhoneNumber,
            to: customerPhoneNumber,
            text: customerSmsText,
          });
        } catch (smsErr) {
          console.error("Telnyx Customer SMS error:", smsErr?.message || smsErr);
        }

        // Owner alert SMS for urgent calls
        if ((callData.triage_priority === 'Emergency' || callData.triage_priority === 'High') && ownerPhone) {
          try {
            await telnyxClient.messages.create({
              from: businessPhoneNumber,
              to: ownerPhone,
              text: `🚨 URGENT ALERT (${callData.triage_priority}): New call for ${companyName} from ${customerPhoneNumber}. Issue: ${callData.content_summary}. Location: ${callData.location}`,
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