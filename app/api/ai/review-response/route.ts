import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
  try {
    const { reviewText, rating, tone, companyName, trade } = await request.json();

    if (!reviewText) {
      return NextResponse.json({ error: 'Review text is required.' }, { status: 400 });
    }

    // Generate prompt based on rating and tone
    let prompt = `You are an expert customer relations manager for ${companyName || 'our contracting company'}, a specialized ${trade || 'HVAC and plumbing'} business. 
    Write a professional review response for a ${rating}-star review that says: "${reviewText}".
    The tone should be ${tone || 'professional and appreciative'}. 
    Keep it concise, polite, and include a subtle local SEO keyword touchpoint if appropriate.`;

    // Call your AI model / OpenAI API here (example placeholder response logic)
    // const aiResponse = await openai.chat.completions.create({...});
    
    // For demonstration, we'll generate a tailored dynamic response:
    const generatedResponse = `Thank you so much for the 5-star review! We're thrilled our team could take care of your ${trade.toLowerCase()} emergency quickly and professionally. If you ever need anything else down the road, don't hesitate to reach out to us at ${companyName}!`;

    return NextResponse.json({ success: true, response: generatedResponse });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}