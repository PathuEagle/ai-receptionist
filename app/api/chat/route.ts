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
    const { message, history, userId } = await request.json();
    
    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const lowerMsg = message.toLowerCase();
    const isEmergency = lowerMsg.includes('emergency') || 
                        lowerMsg.includes('leak') || 
                        lowerMsg.includes('burst') || 
                        lowerMsg.includes('flooding') ||
                        lowerMsg.includes('smoke');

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

    // 2. Format previous history for multi-turn conversation
    const formattedHistory = (history || []).map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Append the current message
    formattedHistory.push({
      role: 'user',
      parts: [{ text: message }]
    });

 // 3. Generate true conversational AI response using Gemini with full context
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite', // Updated to the active model version
      contents: [
        {
          role: 'user',
          parts: [{ text: `System Instruction: You are Pathu, an expert, professional, and friendly AI receptionist for a home service contractor company. Your goal is to converse naturally with the customer, help diagnose their issue, ask clarifying questions (like location, timeline, or severity), and keep responses under 3 sentences.` }]
        },
        ...formattedHistory
      ]
    });
    const replyText = response.text || "I've logged your request! Can you tell me your zip code so I can dispatch the right crew?";

    return NextResponse.json({ success: true, reply: replyText.trim() });

  } catch (err: any) {
    console.error("Web Chat Error details:", err);
    return NextResponse.json({ 
      success: false, 
      reply: `Error: ${err.message || "Something went wrong"}` 
    });
  }
}