import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, companyName, phoneNumber, tradeSpecialty } = body;

    if (!userId || !phoneNumber) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    // Insert or update company settings tied to the user
    const { error } = await supabase
      .from('company_settings')
      .upsert([
        {
          user_id: userId,
          company_name: companyName || "My Home Service Business",
          phone_number: phoneNumber,
          trade_specialty: tradeSpecialty || "General",
          ai_prompt: `You are a professional and friendly AI receptionist for ${companyName || 'our business'}. Help the customer describe their service issue politely and efficiently.`,
          subscription_status: 'active',
          subscription_tier: 'starter'
        }
      ], { onConflict: 'user_id' });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Onboarding Error:", err.message);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}