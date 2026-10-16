import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { stripe } from '../../../../../lib/stripe';
import { headers } from 'next/headers';
import Telnyx from 'telnyx';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const telnyxClient = new Telnyx({ apiKey: process.env.TELNYX_API_KEY });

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
    const userId = session.metadata?.userId;

    let purchasedPhoneNumber = null;
    const isFullVoice = planId === 'pro' || planId === 'elite';

    try {
      // 1. Search for an available local phone number in Telnyx (301 area code)
      const availableNumbers = await (telnyxClient as any).availablePhoneNumbers.list({
        filter: {
          national_destination_code: '301',
          features: ['sms'],
        },
        page: { size: 1 }
      } as any);

      if (availableNumbers.data && availableNumbers.data.length > 0) {
        const numberToBuy = availableNumbers.data[0].phone_number;

        // 2. Purchase the number via Telnyx Number Orders API
        const orderedNumber = await (telnyxClient as any).numberOrders.create({
          phone_numbers: [{ phone_number: numberToBuy }],
        });

        const phoneId = orderedNumber.data?.phone_number_records?.[0]?.phone_number_id || orderedNumber.data?.id;

        // 3. Configure routing based on tier
        if (isFullVoice && process.env.TELNYX_CONNECTION_ID) {
          // Pro / Elite: Full Voice + SMS Routing
          await telnyxClient.phoneNumbers.update(phoneId, {
            connection_id: process.env.TELNYX_CONNECTION_ID,
            messaging_profile_id: process.env.TELNYX_MESSAGING_PROFILE_ID,
          } as any);
        } else {
          // Starter ($97/mo): SMS-Only for Google Reviews & Rebooking
          await telnyxClient.phoneNumbers.update(phoneId, {
            messaging_profile_id: process.env.TELNYX_MESSAGING_PROFILE_ID,
          } as any);
        }
        purchasedPhoneNumber = numberToBuy;
      }
    } catch (telnyxErr: any) {
      console.error("Failed to provision Telnyx phone number:", telnyxErr.message);
    }

    // Update company settings in Supabase
    const query = supabase
      .from('company_settings')
      .update({ 
        subscription_status: 'active',
        subscription_tier: planId,
        phone_type: isFullVoice ? 'full_voice' : 'sms_only',
        ...(purchasedPhoneNumber ? { phone_number: purchasedPhoneNumber } : {})
      });

    if (userId) {
      await query.eq('user_id', userId);
    } else if (customerEmail) {
      await query.eq('user_email', customerEmail);
    }
  }

  return NextResponse.json({ received: true });
}