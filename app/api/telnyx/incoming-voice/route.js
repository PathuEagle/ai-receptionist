import { NextResponse } from 'next/server';
import Telnyx from 'telnyx';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request) {
  // Initialize Supabase inside the handler to prevent build-time failures on Vercel
  const supabase = createClient(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  try {
    const body = await request.json();
    const event = body.data;
    const callControlId = event?.payload?.call_control_id;
    const businessPhoneNumber = event?.payload?.to;

    // 1. Look up company settings based on the dialed phone number
    let companyName = "our home service team";
    let customPrompt = "You are a helpful AI receptionist for a home service business.";

    if (businessPhoneNumber) {
      const { data: companyData, error } = await supabase
        .from('company_settings')
        .select('*')
        .eq('phone_number', businessPhoneNumber)
        .single();

      if (companyData && !error) {
        companyName = companyData.company_name || companyName;
        customPrompt = companyData.ai_prompt || customPrompt;
      }
    }

    // 2. When the call starts ringing, answer and greet using the company's specific name
    if (event?.event_type === 'call.initiated') {
      await telnyxClient.calls.actions.answer(callControlId);

      await telnyxClient.calls.actions.gatherUsingSpeak(callControlId, {
        payload: `Thanks for calling ${companyName}! How can we help you today?`,
        voice: 'female',
        language: 'en-US',
        minimum_digits: 1,
        maximum_digits: 10,
        timeout_millis: 10000,
      });
    }

    // 3. When the user speaks, use the custom company prompt to power Gemini
    if (event?.event_type === 'call.gather.ended') {
      const transcript = event.payload?.speech?.transcription || event.payload?.digits;

      if (transcript) {
        const geminiResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `${customPrompt}\n\nA customer called and said: "${transcript}". Provide a short, polite, conversational response (under 2 sentences) telling them how the team will follow up.`,
        });

        const replyText = geminiResponse.text || `Thanks! We've noted your request for ${companyName} and will call you right back.`;

        await telnyxClient.calls.actions.speak(callControlId, {
          payload: replyText,
          voice: 'female',
          language: 'en-US',
        });
      }
    }

    // 4. When the call hangs up, extract details, save to Supabase, and text the customer
    if (event?.event_type === 'call.hangup' || event?.event_type === 'call.ended') {
      const customerPhoneNumber = event.payload?.from;
      const transcript = event.payload?.recording_url || "Call interaction completed.";

      if (customerPhoneNumber && businessPhoneNumber) {
        const extractionPrompt = `Analyze this home service call context and extract into valid JSON with keys: customer_name (or null), location (or null), query_issue, content_summary, and triage_priority (Low, Medium, High, or Emergency). Transcript: "${transcript}"`;
        
        const extractionResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: extractionPrompt,
          config: { responseMimeType: "application/json" }
        });

        let callData = {
          customer_name: "Unknown",
          location: "Unknown",
          query_issue: "General inquiry",
          content_summary: "Customer called for assistance.",
          triage_priority: "Routine"
        };

        try {
          callData = JSON.parse(extractionResponse.text);
        } catch (e) {
          console.error("Failed to parse JSON extraction", e);
        }

        // Insert call log into Supabase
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

        // Text the customer confirmation from the specific business number
        await telnyxClient.messages.create({
          from: businessPhoneNumber,
          to: customerPhoneNumber,
          text: `Thanks for calling ${companyName}! Summary of your request: ${callData.content_summary} (Priority: ${callData.triage_priority}). We'll be in touch soon!`,
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Voice Webhook Error:", err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}