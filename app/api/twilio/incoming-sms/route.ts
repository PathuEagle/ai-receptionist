import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export async function GET() {
  return new NextResponse("Twilio Webhook Route is Active!", { status: 200 });
}
export async function POST(request: Request) {
  let messageBody = 'Inbound inquiry';
  let fromNumber = '+15555555555';
  let toNumber = '';

  try {
    // Twilio sends data as URL-encoded form data
    const text = await request.text();
    const params = new URLSearchParams(text);
    
    fromNumber = params.get('From') || fromNumber;
    toNumber = params.get('To') || toNumber;
    messageBody = params.get('Body') || messageBody;

    const isEmergency = messageBody.toLowerCase().includes('emergency') || 
                        messageBody.toLowerCase().includes('leak') || 
                        messageBody.toLowerCase().includes('burst');

    let targetUserId = null;

    // 1. Find company owner by Twilio number
    if (toNumber) {
      const { data: companyData } = await supabase
        .from('company_settings')
        .select('user_id')
        .eq('twilio_phone_number', toNumber)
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
    let replyText = "Thanks for reaching out! A contractor will get back to you shortly.";
    const aiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: `You are an AI speed-to-lead receptionist for a local home service contractor. A customer just texted: "${messageBody}". Write a short, professional, friendly text reply (under 160 characters) acknowledging their inquiry, asking a quick follow-up detail (like timeline), and letting them know the team has been notified.` }]
        }
      ]
    });
    
    if (aiResponse.text) {
      replyText = aiResponse.text.trim();
    }

    // 5. Respond immediately with TwiML XML
    const twimlResponse = `
      <Response>
        <Message>${escapeXml(replyText)}</Message>
      </Response>
    `;

    return new Response(twimlResponse, {
      status: 200,
      headers: { 'Content-Type': 'text/xml' },
    });

  } catch (err: any) {
    console.error("Webhook Error:", err.message);
    // Always return a clean 200 OK XML so Twilio never flags a failure or times out
    const fallbackTwiml = `<Response><Message>Thanks for your message! We'll be in touch soon.</Message></Response>`;
    return new Response(fallbackTwiml, {
      status: 200,
      headers: { 'Content-Type': 'text/xml' },
    });
  }
}

function escapeXml(unsafe: string) {
  return unsafe.replace(/[<>&'"]/g, function (c) {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}