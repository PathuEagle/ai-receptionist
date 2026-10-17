import { NextResponse } from 'next/server';
import { stripe } from '../../../../lib/stripe';

const PLANS: Record<string, { name: string; amount: number; description: string }> = {
  starter: {
    name: 'Speed-to-Lead (Starter - Text Only)',
    amount: 9700, // $97.00
    description: 'Instant Missed Call Text-Back, Multi-Language AI Triage, Emergency Sentiment Tagging.',
  },
  pro: {
    name: 'Closing Engine (Pro - Follow-ups & AI Studio)',
    amount: 29700, // $297.00
    description: 'Estimate Follow-Up Sequences, AI Review Responder Studio, Social Media Generator.',
  },
  elite: {
    name: 'Command Center (Elite - Full Automation)',
    amount: 49700, // $497.00
    description: 'Multi-Location Dispatch Dashboard, Custom PDF Pricebook Ingestion, Dedicated Support.',
  },
};

export async function POST(req: Request) {
  try {
    const { planId, userId, customerEmail } = await req.json();

    const selectedPlan = PLANS[planId];
    if (!selectedPlan) {
      return NextResponse.json({ error: 'Invalid plan selected' }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://www.pathuai.site/dashboard';

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: customerEmail || undefined,
      managed_payments: { enabled: false }, // Bypasses the product tax code error
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: selectedPlan.name,
              description: selectedPlan.description,
            },
            unit_amount: selectedPlan.amount,
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId: userId || '', // Passed to webhook for Supabase account mapping
        planId: planId,
        tier: planId,
      },
      subscription_data: {
        trial_period_days: 14,
        metadata: {
          userId: userId || '',
          planId: planId,
          tier: planId,
        },
      },
      success_url: `${appUrl}/dashboard?payment=success&plan=${planId}`,
      cancel_url: `${appUrl}/pricing?payment=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Stripe Checkout Error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

