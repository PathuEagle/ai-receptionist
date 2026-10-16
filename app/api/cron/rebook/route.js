import { NextResponse } from 'next/server';
import Telnyx from 'telnyx';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request) {
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    const nowIso = new Date().toISOString();

    // 1. Find all past clients due for their 6-12 month follow-up
    const { data: dueClients, error } = await supabase
      .from('past_clients')
      .select('*')
      .eq('followup_status', 'scheduled')
      .lte('next_followup_date', nowIso)
      .limit(50);

    if (error) throw error;
    if (!dueClients || dueClients.length === 0) {
      return NextResponse.json({ success: true, sent: 0, message: 'No clients due for rebooking today.' });
    }

    let sentCount = 0;

    for (const client of dueClients) {
      const { data: company } = await supabase
        .from('company_settings')
        .select('company_name, booking_url')
        .eq('phone_number', client.company_phone)
        .single();

      const companyName = company?.company_name || 'our team';
      const bookingUrl = company?.booking_url || 'https://pathuai.site';
      const months = client.rebook_interval_months || 6;

      // 2. Generate natural repeat-job check-in using gemini-3.1-flash-lite
      const prompt = `Write a friendly, casual 2-sentence SMS from ${companyName} to past customer "${client.customer_name}". 
Mention it has been ${months} months since we completed their "${client.service_performed}" and ask if they need a seasonal tune-up, inspection, or any new work done around the house. 
Include this booking link to grab a time slot: ${bookingUrl}. Output ONLY the text message.`;

      let rebookSms = `Hi ${client.customer_name}! It's been ${months} months since ${companyName} helped with your ${client.service_performed}. Due for a tune-up or have another project we can help with? Book a time right here: ${bookingUrl}`;

      try {
        const aiRes = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
        });
        if (aiRes?.text) {
          rebookSms = aiRes.text.trim();
        }
      } catch (aiErr) {
        console.warn('Gemini 3.1 Flash-Lite rebook fallback used:', aiErr?.message);
      }

      try {
        await telnyxClient.messages.create({
          from: client.company_phone,
          to: client.customer_phone,
          text: rebookSms,
        });

        // Schedule the next cycle (e.g. +6 or +12 months out)
        const nextCycle = new Date();
        nextCycle.setMonth(nextCycle.getMonth() + months);

        await supabase
          .from('past_clients')
          .update({ 
            next_followup_date: nextCycle.toISOString(),
            followup_status: 'scheduled' 
          })
          .eq('id', client.id);

        sentCount++;
      } catch (smsErr) {
        console.error('Failed to send rebook SMS:', smsErr?.message);
      }
    }

    return NextResponse.json({ success: true, sent: sentCount });
  } catch (err) {
    console.error('Rebook Cron Error:', err);
    return NextResponse.json({ success: false, error: err?.message || err }, { status: 500 });
  }
}