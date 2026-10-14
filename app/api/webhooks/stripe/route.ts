import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Missing webhook signature or secret' }, { status: 400 });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as any;
      const businessId = session.metadata?.businessId;
      const planId = session.metadata?.planId;

      console.log(`Payment confirmed for business: ${businessId}, Plan: ${planId}`);

      // Update business record in Supabase
      if (businessId && businessId !== 'default-business') {
        await supabaseAdmin
          .from('businesses')
          .update({
            // Assuming subscription columns exist or can be stored
            updated_at: new Date().toISOString(),
          })
          .eq('id', businessId);
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as any;
      console.log(`Subscription cancelled: ${subscription.id}`);
      break;
    }

    default:
      console.log(`Unhandled Stripe event type: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}