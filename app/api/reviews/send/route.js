import { NextResponse } from 'next/server';
import Telnyx from 'telnyx';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      customers, // Array of { customerName, customerPhone, jobType } OR single fields below
      customerPhone, 
      customerName, 
      jobType, 
      businessPhone,
      rebookMonths,
      sendReviewNow = true 
    } = body;

    if (!businessPhone) {
      return NextResponse.json({ success: false, error: 'Missing businessPhone' }, { status: 400 });
    }

    const supabase = createClient(
      process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    // 1. Fetch Company Settings
    const { data: company } = await supabase
      .from('company_settings')
      .select('company_name, google_review_url, rebook_interval_months')
      .eq('phone_number', businessPhone)
      .single();

    const companyName = company?.company_name || 'our team';
    const reviewUrl = company?.google_review_url || 'https://pathuai.site';
    const intervalMonths = Number(rebookMonths || company?.rebook_interval_months || 6);

    // Normalize input into a list so both single-add and CSV bulk upload work seamlessly
    const clientList = Array.isArray(customers) && customers.length > 0
      ? customers
      : [{ customerName, customerPhone, jobType }];

    const followUpDate = new Date();
    followUpDate.setMonth(followUpDate.getMonth() + intervalMonths);

    let processedCount = 0;

    for (const client of clientList) {
      if (!client.customerPhone) continue;

      const cName = client.customerName || 'there';
      const cJob = client.jobType || 'service visit';

      // 2. Send immediate Google Review SMS if enabled
      if (sendReviewNow) {
        const prompt = `Write a warm, natural 2-sentence SMS from ${companyName} to a customer named "${cName}" right after completing their "${cJob}". 
Say we loved doing a great job for them today, and ask if they could spare 30 seconds to leave a quick Google review because it really helps our local business out. 
End with this exact link: ${reviewUrl}. Output ONLY the plain text message.`;

        let smsText = `Hi ${cName}! Thanks for trusting ${companyName} with your ${cJob} today. We loved helping you out—if you have 30 seconds, could you leave us a quick Google review? It really helps our business: ${reviewUrl}`;

        try {
          const aiResponse = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: prompt,
          });
          if (aiResponse?.text) {
            smsText = aiResponse.text.trim();
          }
        } catch (aiErr) {
          console.warn('Gemini 3.1 Flash-Lite fallback used:', aiErr?.message);
        }

        try {
          await telnyxClient.messages.create({
            from: businessPhone,
            to: client.customerPhone,
            text: smsText,
          });
        } catch (smsErr) {
          console.error(`Telnyx SMS error for ${client.customerPhone}:`, smsErr?.message);
        }
      }

      // 3. Save customer into past_clients for automated 6-12 month rebooking
      await supabase.from('past_clients').insert([
        {
          company_phone: businessPhone,
          customer_name: client.customerName || 'Valued Customer',
          customer_phone: client.customerPhone,
          service_performed: cJob,
          review_sent: sendReviewNow,
          rebook_interval_months: intervalMonths,
          next_followup_date: followUpDate.toISOString(),
          followup_status: 'scheduled'
        }
      ]);

      processedCount++;
    }

    return NextResponse.json({ 
      success: true, 
      processed: processedCount,
      nextFollowUpDate: followUpDate.toISOString() 
    });
  } catch (err) {
    console.error('Review & Rebook Ingestion Error:', err);
    return NextResponse.json({ success: false, error: err?.message || err }, { status: 500 });
  }
}