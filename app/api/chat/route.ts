import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request: Request) {
  try {
    const { message, userId } = await request.json();
    
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const isEmergency = message.toLowerCase().includes('emergency') || 
                        message.toLowerCase().includes('leak') || 
                        message.toLowerCase().includes('burst');

    // 1. Insert lead into Supabase
    await supabase.from('leads').insert([
      {
        user_id: userId || null,
        caller_phone: 'Web Chat User',
        caller_name: 'Website Visitor',
        issue: message,
        urgency: isEmergency ? 'emergency' : 'standard',
        status: 'new'
      }
    ]);

    // 2. Generate AI response using Gemini
    let replyText = "Thanks for reaching out! A contractor will get back to you shortly.";
    const aiResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [{ text: `You are an AI speed-to-lead receptionist for a local home service contractor. A customer just sent a web chat message: "${message}". Write a short, professional, friendly reply acknowledging their inquiry and asking a quick follow-up detail.` }]
        }
      ]
    });
    
    if (aiResponse.text) {
      replyText = aiResponse.text.trim();
    }

    // 3. Return JSON response for the frontend UI
    return NextResponse.json({ success: true, reply: replyText });

  } catch (err: any) {
    console.error("Web Chat Error:", err.message);
    return NextResponse.json({ success: false, reply: "Thanks for your message! We'll be in touch soon." }, { status: 500 });
  }
}