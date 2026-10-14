import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import twilio from 'twilio';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

export async function GET(request: Request) {
  try {
    // Optional: Secure your cron route with a secret key header check
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET_KEY}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch pending estimates that need follow-ups
    const { data: estimates, error } = await supabase
      .from('estimates')
      .select('*, company_settings(*)')
      .eq('status', 'pending')
      .lt('touchpoint_stage', 3);

    if (error) throw error;

    let processedCount = 0;

    for (const est of estimates || []) {
      const createdAt = new Date(est.created_at).getTime();
      const now = new Date().getTime();
      const diffDays = (now - createdAt) / (1000 * 60 * 60 * 24);

      let nextStage = est.touchpoint_stage;
      let messageBody = '';

      // Day 2 Follow-up
      if (diffDays >= 2 && est.touchpoint_stage < 1) {
        messageBody = `Hi ${est.homeowner_name}, this is ${est.company_settings?.ai_name || 'Sarah'} from ${est.company_settings?.company_name || 'our team'}. Just checking in to see if you had any questions regarding the estimate we sent over for your repair. Ready to get this scheduled?`;
        nextStage = 1;
      }
      // Day 5 Follow-up
      else if (diffDays >= 5 && est.touchpoint_stage < 2) {
        messageBody = `Hi ${est.homeowner_name}, following up on your pending quote with ${est.company_settings?.company_name}. Calendar spots for this week are filling up fast—let us know if you'd like to move forward!`;
        nextStage = 2;
      }
      // Day 10 Final Touchpoint
      else if (diffDays >= 10 && est.touchpoint_stage < 3) {
        messageBody = `Hi ${est.homeowner_name}, we're closing out our active quotes for the month. Are you still looking to get your project completed, or should we archive your estimate?`;
        nextStage = 3;
      }

      if (messageBody) {
        // Send SMS via Twilio
        await twilioClient.messages.create({
          body: messageBody,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: est.homeowner_phone
        });

        // Update touchpoint stage in DB
        await supabase
          .from('estimates')
          .update({ touchpoint_stage: nextStage })
          .eq('id', est.id);

        processedCount++;
      }
    }

    return NextResponse.json({ success: true, processed: processedCount });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}