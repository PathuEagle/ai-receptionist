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

    // 1. Safely look up company settings including booking_url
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
        console.warn("Company lookup skipped:", dbErr.message);
      }
    }

    // 2. When the call starts ringing, answer and use a natural, human-paced greeting
    if (event?.event_type === 'call.initiated') {
      await telnyxClient.calls.actions.answer(callControlId);

      await telnyxClient.calls.actions.gatherUsingSpeak(callControlId, {
        payload: `Hi there... thanks for calling ${companyName}. How can we help you out today?`,
        voice: 'female',
        language: 'en-US',
        minimum_digits: 1,
        maximum_digits: 10,
        timeout_millis: 10000,
      });
    }

    // 3. When the user speaks, use Gemini with natural pacing
    if (event?.event_type === 'call.gather.ended') {
      const transcript = event.payload?.speech?.transcription || event.payload?.digits;

      if (transcript) {
        const geminiResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `${customPrompt}\n\nA customer called and said: "${transcript}". Provide a short, polite, conversational response (under 2 sentences) telling them how the team will follow up.`,
        });

        const replyText = geminiResponse.text || `Got it... we've noted your request for ${companyName} and someone will call you right back.`;

        await telnyxClient.calls.actions.speak(callControlId, {
          payload: replyText,
          voice: 'female',
          language: 'en-US',
        });
      }
    }

    // 4. When the call hangs up - with safe fallbacks, owner alerts, and booking links
    if (event?.event_type === 'call.hangup' || event?.event_type === 'call.ended') {
      const customerPhoneNumber = event.payload?.from;
      const transcript = event.payload?.recording_url || "Standard home service phone inquiry completed.";

      if (customerPhoneNumber && businessPhoneNumber) {
        try {
          const extractionPrompt = `Analyze this home service call context and extract into valid JSON with keys: customer_name (or null), location (or null), query_issue, content_summary, and triage_priority (Low, Medium, High, or Emergency). Context: "${transcript}"`;
          
          const extractionResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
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
            console.error("Failed to parse JSON extraction", e);
          }

          // Insert into Supabase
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

          // Construct customer confirmation text with optional booking link
          const customerSmsText = bookingUrl
            ? `Thanks for calling ${companyName}! Summary: ${callData.content_summary}. Schedule your service visit instantly here: ${bookingUrl}`
            : `Thanks for calling ${companyName}! Summary: ${callData.content_summary} (Priority: ${callData.triage_priority}). We'll be in touch soon!`;

          // Text confirmation to customer
          await telnyxClient.messages.create({
            from: businessPhoneNumber,
            to: customerPhoneNumber,
            text: customerSmsText,
          });

          // Send instant SMS alert to the business owner if it's High or Emergency priority
          if ((callData.triage_priority === 'Emergency' || callData.triage_priority === 'High') && ownerPhone) {
            await telnyxClient.messages.create({
              from: businessPhoneNumber,
              to: ownerPhone,
              text: `🚨 URGENT ALERT (${callData.triage_priority}): New call for ${companyName} from ${customerPhoneNumber}. Issue: ${callData.content_summary}. Location: ${callData.location}`,
            });
          }
        } catch (hangupErr) {
          console.error("Error processing hangup/logging:", hangupErr.message);
        }
      }
    }

    // ALWAYS return 200 OK so Telnyx stops retrying the webhook event
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("Voice Webhook Critical Error:", err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 200 });
  }
}