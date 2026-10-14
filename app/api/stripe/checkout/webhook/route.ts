import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { stripe } from '../../../../../lib/stripe';
import { headers } from 'next/headers';
import twilio from 'twilio';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature') as string;

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle successful subscription creation or checkout
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    const customerEmail = session.customer_email || session.customer_details?.email;
    const planId = session.metadata?.planId || session.metadata?.tier || 'starter';
    const userId = session.metadata?.userId; // Recommended: pass userId in Stripe checkout metadata

    let purchasedPhoneNumber = null;

    // Only buy a dedicated Twilio number if they chose Pro or Elite (skip for Starter tier)
    if (planId === 'pro' || planId === 'elite') {
      try {
        // Search for an available local number in the DMV area (e.g., 703 for NoVA / 202 for D.C.)
        const availableNumbers = await twilioClient.availablePhoneNumbers('US')
          .local
          .list({ areaCode: '703', limit: 1 } as any);

        if (availableNumbers.length > 0) {
          const numberToBuy = availableNumbers[0].phoneNumber;

          // Purchase the number and map its SMS webhook to your app
          const purchased = await twilioClient.incomingPhoneNumbers.create({
            phoneNumber: numberToBuy,
            smsUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/twilio/incoming-sms`,
            smsMethod: 'POST',
          });

          purchasedPhoneNumber = purchased.phoneNumber;
        }
      } catch (twilioErr: any) {
        console.error("Failed to provision Twilio phone number:", twilioErr.message);
      }
    }

    // Update company settings in Supabase using userId if available, otherwise fallback to customer email
    const query = supabase
      .from('company_settings')
      .update({ 
        subscription_status: 'active',
        subscription_tier: planId,
        ...(purchasedPhoneNumber ? { twilio_phone_number: purchasedPhoneNumber } : {})
      });

    if (userId) {
      await query.eq('user_id', userId);
    } else if (customerEmail) {
      await query.eq('user_email', customerEmail);
    }
  }

  return NextResponse.json({ received: true });
}