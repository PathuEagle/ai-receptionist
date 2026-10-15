import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize the Google Gen AI SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request: Request) {
  try {
    let fromNumber = '+15555555555';
    let toNumber = '';
    let messageBody = 'Inbound inquiry';

    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      const body = await request.json();
      fromNumber = body.From || body.from || fromNumber;
      toNumber = body.To || body.to || '';
      messageBody = body.Body || body.body || messageBody;
    } else {
      const text = await request.text();
      const params = new URLSearchParams(text);
      fromNumber = params.get('From') || fromNumber;
      toNumber = params.get('To') || '';
      messageBody = params.get('Body') || messageBody;
    }

    const isEmergency = messageBody.toLowerCase().includes('emergency') || 
                        messageBody.toLowerCase().includes('leak') || 
                        messageBody.toLowerCase().includes('burst');

    let targetUserId = null;

    // 1. Try to find the contractor who owns this specific Twilio phone number
    if (toNumber) {
      const { data: companyData } = await supabase
        .from('company_settings')
        .select('user_id')
        .eq('twilio_phone_number', toNumber)
        .single();
      
      if (companyData) {
        targetUserId = companyData.user_id;
      }
    }

    // 2. Fallback to the first registered user if no dedicated number match is found
    if (!targetUserId) {
      const { data: fallbackData } = await supabase
        .from('company_settings')
        .select('user_id')
        .limit(1)
        .single();
      
      targetUserId = fallbackData?.user_id || null;
    }

    // 3. Insert the lead into Supabase tied to the correct user
    const { error } = await supabase.from('leads').insert([
      {
        user_id: targetUserId,
        caller_phone: fromNumber,
        caller_name: 'Inbound Caller',
        issue: messageBody,
        urgency: isEmergency ? 'emergency' : 'standard',
        status: 'new'
      }
    ]);

    if (error) {
      console.error("Supabase Database Insert Error:", error.message);
    }

    // 4. Generate AI response using Gemini
    let replyText = "Thanks for reaching out to Pathu.Ai! A contractor will get back to you shortly.";
    try {
      const aiResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `You are an instant AI speed-to-lead receptionist for a local home service/flooring contractor. 
                A customer just texted: "${messageBody}". 
                Write a short, professional, friendly text message reply (under 160 characters) acknowledging their inquiry, asking a quick follow-up detail (like timeline or room size), and letting them know the team has been notified.`
              }
            ]
          }
        ]
      });
      if (aiResponse.text) {
        replyText = aiResponse.text.trim();
      }
    } catch (aiErr: any) {
      console.error("Gemini AI Generation Error:", aiErr.message);
    }

    // 5. Return TwiML XML so Twilio texts the sender back automatically
    const twimlResponse = `
      <Response>
        <Message>${escapeXml(replyText)}</Message>
      </Response>
    `;

    return new Response(twimlResponse, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml',
      },
    });

  } catch (err: any) {
    console.error("Server Exception:", err.message);
    const errorTwiml = `<Response><Message>We received your message and are processing your request.</Message></Response>`;
    return new Response(errorTwiml, {
      status: 200,
      headers: { 'Content-Type': 'text/xml' },
    });
  }
}

// Helper to escape XML special characters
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