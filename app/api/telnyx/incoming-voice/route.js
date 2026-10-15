import { NextResponse } from 'next/server';
import Telnyx from 'telnyx';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

export async function POST(request) {
  try {
    const body = await request.json();
    const event = body.data;
    const callControlId = event?.payload?.call_control_id;

    if (event?.event_type === 'call.initiated') {
      await telnyxClient.calls.actions.answer(callControlId);
      await telnyxClient.calls.actions.gatherUsingSpeak(callControlId, {
        payload: "Thanks for calling! How can we help you with your home service needs today?",
        voice: 'female',
        language: 'en-US',
        minimum_digits: 1,
        maximum_digits: 10,
        timeout_millis: 10000,
      });
    }

    if (event?.event_type === 'call.gather.ended') {
      const transcript = event.payload?.speech?.transcription || event.payload?.digits;

      if (transcript) {
        const geminiResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `You are an AI receptionist for a home service business. A customer called and said: "${transcript}". Provide a short, polite, conversational response (under 2 sentences) telling them how the team will follow up.`,
        });

        const replyText = geminiResponse.text || "Thanks! We've noted your request and will call you right back.";

        await telnyxClient.calls.actions.speak(callControlId, {
          payload: replyText,
          voice: 'female',
          language: 'en-US',
        });
      }
    }

    // When the call hangs up, extract details and save to Supabase + text the user
    if (event?.event_type === 'call.hangup' || event?.event_type === 'call.ended') {
      const customerPhoneNumber = event.payload?.from;
      const businessPhoneNumber = event.payload?.to;
      const transcript = event.payload?.recording_url || "Call interaction completed."; // or tracked session transcript

      if (customerPhoneNumber && businessPhoneNumber) {
        // Use Gemini to structure the call log data in JSON format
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

        // 1. Insert into Supabase dashboard table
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

        // 2. Text the customer a quick summary
        await telnyxClient.messages.create({
          from: businessPhoneNumber,
          to: customerPhoneNumber,
          text: `Thanks for calling! Summary of your request: ${callData.content_summary} (Priority: ${callData.triage_priority}). We'll be in touch soon!`,
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Voice Webhook Error:", err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}