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

    // 2. Answer and listen for SPEECH (not just keypad digits)
    if (event?.event_type === 'call.initiated') {
      await telnyxClient.calls.actions.answer(callControlId);

      await telnyxClient.calls.actions.gatherUsingSpeak(callControlId, {
        payload: `Hi there, thanks for calling ${companyName}. How can we help you out today?`,
        voice: 'female',
        language: 'en-US',
        // Enable voice speech-to-text recognition
        speech: true,
        speech_timeout_millis: 3000,
        timeout_millis: 12000,
      });
    }

    // 3. When the user finishes speaking
    if (event?.event_type === 'call.gather.ended') {
      const speechTranscript = event.payload?.speech?.transcription;
      const digits = event.payload?.digits;
      const transcript = speechTranscript || digits;

      console.log("Gather transcript captured:", transcript);

      if (transcript) {
        // Use gemini-2.0-flash (valid model)
        const geminiResponse = await ai.models.generateContent({
          model: 'gemini-2.0-flash',
          contents: `${customPrompt}\n\nA customer called and said: "${transcript}". Provide a short, polite, conversational response (under 2 sentences) telling them how the team will follow up.`,
        });

        const replyText = geminiResponse.text || `Got it... we've noted your request for ${companyName} and someone will follow up right away.`;

        await telnyxClient.calls.actions.speak(callControlId, {
          payload: replyText,
          voice: 'female',
          language: 'en-US',
        });
      } else {
        // Fallback prompt if nothing was transcribed
        await telnyxClient.calls.actions.speak(callControlId, {
          payload: `Thanks for calling ${companyName}. We have logged your call and will follow up shortly via text message.`,
          voice: 'female',
          language: 'en-US',
        });
      }
    }

    // 4. Hangup / Logging & SMS follow-up
    if (event?.event_type === 'call.hangup' || event?.event_type === 'call.ended') {
      const customerPhoneNumber = event.payload?.from;
      const transcript = event.payload?.recording_url || "Customer called regarding an urgent home service request.";

      if (customerPhoneNumber && businessPhoneNumber) {
        try {
          const extractionPrompt = `Analyze this home service call context and extract into valid JSON with keys: customer_name (or null), location (or null), query_issue, content_summary, and triage_priority (Low, Medium, High, or Emergency). Context: "${transcript}"`;
          
          // Use gemini-2.0-flash
          const extractionResponse = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: extractionPrompt,
            config: { responseMimeType: "application/json" }
          });

          let callData = {
            customer_name: "Caller",
            location: "Not specified",
            query_issue: "General inquiry",
            content_summary: "Customer called for assistance.",
            triage_priority: "Routine"
          };

          try {
            callData = JSON.parse(extractionResponse.text);
          } catch (e) {
            console.error("Failed to parse JSON extraction:", e);
          }

          // Insert into Supabase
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

          // Build SMS text with booking URL if present
          const customerSmsText = bookingUrl
            ? `Thanks for calling ${companyName}! Summary: ${callData.content_summary}. Schedule your service visit instantly here: ${bookingUrl}`
            : `Thanks for calling ${companyName}! Summary: ${callData.content_summary} (Priority: ${callData.triage_priority}). We'll be in touch soon!`;

          // Send confirmation SMS
          try {
            await telnyxClient.messages.create({
              from: businessPhoneNumber,
              to: customerPhoneNumber,
              text: customerSmsText,
            });
          } catch (smsErr) {
            console.error("Telnyx Customer SMS error:", smsErr);
          }

          // Alert owner if High or Emergency
          if ((callData.triage_priority === 'Emergency' || callData.triage_priority === 'High') && ownerPhone) {
            try {
              await telnyxClient.messages.create({
                from: businessPhoneNumber,
                to: ownerPhone,
                text: `🚨 URGENT ALERT (${callData.triage_priority}): New call for ${companyName} from ${customerPhoneNumber}. Issue: ${callData.content_summary}. Location: ${callData.location}`,
              });
            } catch (ownerSmsErr) {
              console.error("Telnyx Owner Alert SMS error:", ownerSmsErr);
            }
          }
        } catch (hangupErr) {
          console.error("Error processing hangup/logging:", hangupErr);
        }
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Voice Webhook Critical Error:", err);
    return NextResponse.json({ success: false, error: err?.message || err }, { status: 200 });
  }
}