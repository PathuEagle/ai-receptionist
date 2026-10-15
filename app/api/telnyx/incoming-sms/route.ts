import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
import Telnyx from 'telnyx'; // Capital 'T'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });

export async function GET() {
  return new NextResponse("Telnyx Webhook Route is Active!", { status: 200 });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Telnyx sends delivery receipts to this webhook too. We only process actual inbound texts.
    if (body?.data?.event_type !== 'message.received') {
      return NextResponse.json({ success: true });
    }

    const payload = body.data.payload;
    const fromNumber = payload.from.phone_number;
    const toNumber = payload.to[0].phone_number;
    const messageBody = payload.text || 'Inbound inquiry';

    const lowerMsg = messageBody.toLowerCase();
    const isEmergency = lowerMsg.includes('emergency') || 
                        lowerMsg.includes('leak') || 
                        lowerMsg.includes('burst');

    let targetUserId = null;

    // 1. Find company owner by Telnyx number
    if (toNumber) {
      const { data: companyData } = await supabase
        .from('company_settings')
        .select('user_id')
        .eq('telnyx_phone_number', toNumber) // Updated DB column
        .single();
      
      if (companyData) targetUserId = companyData.user_id;
    }

    // 2. Fallback user
    if (!targetUserId) {
      const { data: fallbackData } = await supabase
        .from('company_settings')
        .select('user_id')
        .limit(1)
        .single();
      
      targetUserId = fallbackData?.user_id || null;
    }

    // 3. Insert lead into Supabase
    await supabase.from('leads').insert([
      {
        user_id: targetUserId,
        caller_phone: fromNumber,
        caller_name: 'Inbound Caller',
        issue: messageBody,
        urgency: isEmergency ? 'emergency' : 'standard',
        status: 'new'
      }
    ]);

    // 4. Generate AI response from Gemini
    const aiResponse = await ai.models.generateContent({
  model: 'models/gemini-3.8-flash',// Updated to the active model
      contents: [
        {
          role: 'user',
          parts: [{ text: `You are an AI speed-to-lead receptionist for a local home service contractor. A customer just texted: "${messageBody}". Write a short, professional, friendly text reply (under 160 characters) acknowledging their inquiry, asking a quick follow-up detail (like timeline), and letting them know the team has been notified.` }]
        }
      ]
    });
    
    const replyText = aiResponse.text || "Thanks for reaching out! A contractor will get back to you shortly.";

    // 5. Respond actively using the Telnyx SDK (No TwiML XML needed!)
    await telnyxClient.messages.send({
      from: toNumber,
      to: fromNumber,
      text: replyText.trim()
    });

    return NextResponse.json({ success: true });

  } catch (err: any) {
    console.error("Webhook Error:", err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}