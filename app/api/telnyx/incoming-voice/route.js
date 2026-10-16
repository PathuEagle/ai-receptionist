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
    let companyName = "your business";
    let ownerPhone = null;
    let bookingUrl = "https://pathuai.site";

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

    // 2. Answer with neural voice greeting and collect speech
    if (eventType === 'call.initiated') {
      await telnyxClient.calls.actions.answer(callControlId);

      try {
        await telnyxClient.calls.actions.gatherUsingAI(callControlId, {
          greeting: `Hi there! Thanks for calling ${companyName}. This is your live interactive AI receptionist demo. Go ahead and tell me what service or emergency you need help with!`,
          voice: 'AWS.Polly.Ruth-Neural',
          user_response_timeout_ms: 8000,
          gather_ended_speech: `Got it! We have logged those details and just sent our instant scheduling link straight to your phone.`,
          parameters: {
            type: "object",
            properties: {
              service_issue: {
                type: "string",
                description: "The service problem or emergency described by the caller"
              }
            },
            required: ["service_issue"]
          }
        });
      } catch (aiGatherErr) {
        console.error("gatherUsingAI fallback trigger:", aiGatherErr?.message || aiGatherErr);
        await telnyxClient.calls.actions.speak(callControlId, {
          payload: `Hi there! Thanks for calling ${companyName}. Go ahead and describe your issue after the tone.`,
          voice: 'AWS.Polly.Ruth-Neural',
          language: 'en-US'
        });
      }
    }

    // 3. User finishes speaking -> Natural gemini-3.1-flash-lite conversational reply
    if (eventType === 'call.ai_gather.ended' || eventType === 'call.gather.ended') {
      const transcript = event.payload?.result?.service_issue || 
                         event.payload?.speech?.transcription || 
                         event.payload?.digits;

      console.log("Gather transcript captured:", transcript);

      if (transcript) {
        try {
          const humanPrompt = `You are Ruth, an ultra-realistic, warm, and natural phone receptionist for ${companyName}.
The caller just said: "${transcript}".

Guidelines:
- Reply in 1 or 2 short, punchy sentences.
- Speak naturally with human cadence (e.g., "Got it, oh absolutely...", "I hear you, we can definitely get someone out...").
- Acknowledge their issue, confirm it's logged for the demo, and remind them that our booking link was just texted to their phone so they can install this on their line.`;

          const geminiResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: humanPrompt,
          });

          const replyText = geminiResponse?.text || `Got it, I completely understand. We've logged this for ${companyName} and just texted you our link to install this on your line!`;

          await telnyxClient.calls.actions.speak(callControlId, {
            payload: replyText,
            voice: 'AWS.Polly.Ruth-Neural',
            language: 'en-US',
          });
        } catch (geminiErr) {
          console.error("Gemini 3.1 Flash-Lite generation error:", geminiErr?.message || geminiErr);
          await telnyxClient.calls.actions.speak(callControlId, {
            payload: `Got it! We've logged your request for ${companyName} and texted you our direct booking link.`,
            voice: 'AWS.Polly.Ruth-Neural',
            language: 'en-US',
          });
        }
      }
    }

    // 4. Call ended -> Extract triage data with gemini-3.1-flash-lite and dispatch demo SMS
    if (eventType === 'call.hangup' || eventType === 'call.ended') {
      const customerPhoneNumber = event.payload?.from;
      const transcript = event.payload?.result?.service_issue || 
                         event.payload?.recording_url || 
                         "Live demo call completed.";

      if (customerPhoneNumber && businessPhoneNumber) {
        let callData = {
          customer_name: "Prospect / Owner",
          location: "Not specified",
          query_issue: "Interactive AI Demo Test",
          content_summary: transcript,
          triage_priority: "High"
        };

        try {
          const extractionPrompt = `Analyze this service demo call context and extract into valid JSON with keys: customer_name (or null), location (or null), query_issue, content_summary, and triage_priority (Low, Medium, High, or Emergency). Context: "${transcript}"`;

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

        // Send high-converting conversion SMS
        const customerSmsText = `⚡ Pathu.Ai Live Demo Complete! 
We logged your test issue: "${callData.content_summary}".

Imagine this answering your missed customer calls 24/7 and booking jobs on your calendar while you're on site.

Want this installed on your business line this week? Schedule a 10-min setup call here: ${bookingUrl}`;

        try {
          await telnyxClient.messages.create({
            from: businessPhoneNumber,
            to: customerPhoneNumber,
            text: customerSmsText,
          });
        } catch (smsErr) {
          console.error("Telnyx Customer SMS error:", smsErr?.message || smsErr);
        }

        // Owner alert SMS for high priority
        if ((callData.triage_priority === 'Emergency' || callData.triage_priority === 'High') && ownerPhone) {
          try {
            await telnyxClient.messages.create({
              from: businessPhoneNumber,
              to: ownerPhone,
              text: `🚨 URGENT ALERT (${callData.triage_priority}): New call for ${companyName} from ${customerPhoneNumber}. Issue: ${callData.content_summary}.`,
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