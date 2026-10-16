'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Check, 
  Zap, 
  PhoneCall, 
  Sparkles, 
  ArrowLeft,
  AlertCircle,
  Loader2,
  Lock,
  Star,
  Repeat
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const PRICING_TIERS = [
  {
    id: 'starter',
    name: 'Review & Rebook Bot',
    stripeLabel: '(Starter Tier)',
    subtitle: 'Skyrocket your Google reviews in 30 seconds and auto-rebook past clients every 6–12 months.',
    price: 97,
    highlight: false,
    badge: 'FASTEST ROI • 1 JOB PAYS FOR A YEAR',
    features: [
      'Instant Post-Job Google Review SMS Promoter',
      'Automated 6–12 Month Past Client Rebooking Texts',
      '1-Click Past Client CSV Upload (Jobber, QuickBooks, Excel)',
      '10-Second Mobile Quick-Add Job Portal',
      'AI Google Review Reply Responder Studio'
    ],
    lockedFeatures: [
      '24/7 Live AI Voice Receptionist (Pro)',
      'Real-Time Call Triage & Leads Pipeline (Pro)',
      'Instant Cal.com Missed-Call SMS Booking (Pro)'
    ]
  },
  {
    id: 'pro',
    name: '24/7 AI Voice Receptionist',
    stripeLabel: '(Pro Tier)',
    subtitle: 'Everything in Starter + our 24/7 human-like AI receptionist that answers calls & books jobs.',
    price: 297,
    highlight: true,
    badge: 'MOST POPULAR • COMPLETE FRONT DESK',
    features: [
      'Everything in Review & Rebook Bot Included',
      '24/7 Live AI Voice Receptionist (Natural Neural Voice)',
      'Instant Cal.com Booking Link SMS on Call Hangup',
      'Unlocked Live Lead Pipeline & Call Triage Dashboard',
      'Emergency Detection & Instant Owner SMS Alerts',
      'AI Auto-Quoting & Estimate Engine'
    ],
    lockedFeatures: []
  },
  {
    id: 'elite',
    name: 'Command Center',
    stripeLabel: '(Elite Tier)',
    subtitle: 'Full multi-location dispatch, custom pricebooks, and enterprise CRM integration.',
    price: 497,
    highlight: false,
    badge: 'MULTI-LOCATION',
    features: [
      'Everything in 24/7 AI Voice Receptionist',
      'Multi-Location Dispatch Dashboard',
      'Custom PDF Pricebook AI Ingestion',
      'Custom CRM Webhook Integration',
      'Dedicated Account Engineer'
    ],
    lockedFeatures: []
  },
];

export default function PricingPage() {
  const [currentTier, setCurrentTier] = useState<string>('free');
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>('inactive');
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUserPlan() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('company_settings')
        .select('subscription_tier, subscription_status')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setCurrentTier(data.subscription_tier || 'free');
        setSubscriptionStatus(data.subscription_status || 'inactive');
      }
    }
    fetchUserPlan();
  }, []);

  const isActiveSub = subscriptionStatus === 'active' || subscriptionStatus === 'trialing';

  const handleSubscribe = async (planId: string) => {
    setErrorMessage(null);

    if (isActiveSub && currentTier !== 'free' && currentTier !== planId) {
      setErrorMessage(`You are currently subscribed to the ${currentTier.toUpperCase()} tier. Please cancel your active subscription before switching or upgrading plans.`);
      return;
    }

    if (currentTier === planId && isActiveSub) {
      alert("You are already subscribed to this plan!");
      return;
    }

    setLoadingPlan(planId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setErrorMessage('You must be logged in to select a plan.');
        setLoadingPlan(null);
        return;
      }

      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          userId: user.id,
          customerEmail: user.email,
        }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setErrorMessage(data.error || 'Failed to initialize payment gateway.');
      }
    } catch (err: any) {
      setErrorMessage('Error redirecting to Stripe: ' + err.message);
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm("Are you sure you want to cancel your active subscription?")) return;

    setLoadingPlan('cancelling');
    try {
      const res = await fetch('/api/stripe/cancel-subscription', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert("Subscription successfully cancelled.");
        window.location.reload();
      } else {
        setErrorMessage(data.error || 'Failed to cancel subscription.');
      }
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA] font-sans p-6 md:p-12 relative overflow-hidden pb-32">
      {/* Cyber Grid Atmosphere Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-b from-blue-600/15 via-cyan-500/10 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex items-center justify-between pb-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs font-mono text-[#60A5FA] hover:text-white transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-[#A1A1AA]">14-Day Free Trial Available</span>
          </div>
        </div>

        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121214] border border-[#2A2A2F] text-[#60A5FA] text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" /> High-ROI Trade Infrastructure
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            One Extra Job Pays For Your Entire Year.
          </h1>
          <p className="text-[#A1A1AA] mt-4 text-base leading-relaxed">
            Start with our $97/mo Review & Rebooking Bot to outrank local competitors on Google Maps and reactivate past customers, or unlock our 24/7 AI Voice Receptionist so you never miss an emergency call.
          </p>
        </div>

        {errorMessage && (
          <div className="max-w-xl mx-auto mb-10 bg-rose-500/10 border border-rose-500/20 p-5 rounded-2xl flex items-start gap-3 text-rose-300 text-sm shadow-xl">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1 space-y-3">
              <p>{errorMessage}</p>
              {isActiveSub && (
                <button 
                  onClick={handleCancelSubscription}
                  disabled={loadingPlan === 'cancelling'}
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-lg transition-colors shadow-md cursor-pointer disabled:opacity-50"
                >
                  {loadingPlan === 'cancelling' ? 'Cancelling Subscription...' : 'Cancel Active Subscription'}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PRICING_TIERS.map((tier) => {
            const isCurrentPlan = currentTier === tier.id && isActiveSub;

            return (
              <div
                key={tier.id}
                className={`rounded-2xl p-8 flex flex-col justify-between transition-all relative ${
                  isCurrentPlan
                    ? 'bg-[#121214] border-2 border-blue-500 ring-4 ring-blue-500/20 shadow-xl md:-translate-y-2'
                    : tier.highlight
                    ? 'bg-[#121214] border-2 border-blue-500/80 shadow-xl md:-translate-y-2'
                    : 'bg-[#121214]/70 border border-[#2A2A2F] hover:border-[#71717A]'
                }`}
              >
                {isCurrentPlan ? (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white font-black text-[10px] tracking-widest px-3.5 py-1 rounded-full uppercase shadow-md whitespace-nowrap">
                    Current Active Plan
                  </div>
                ) : tier.badge ? (
                  <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 font-black text-[10px] tracking-widest px-3.5 py-1 rounded-full uppercase shadow-md whitespace-nowrap ${
                    tier.highlight 
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white' 
                      : 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                  }`}>
                    {tier.badge}
                  </div>
                ) : null}

                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                    <span className="text-xs font-mono text-[#60A5FA]">{tier.stripeLabel}</span>
                  </div>
                  <p className="text-xs text-[#A1A1AA] mt-2 min-h-[36px] leading-relaxed">{tier.subtitle}</p>

                  <div className="mt-6 mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-white">${tier.price}</span>
                      <span className="text-sm font-semibold text-[#A1A1AA]">/ month</span>
                    </div>
                    <span className="text-[11px] font-mono text-[#60A5FA]">Includes 14-day free trial</span>
                  </div>

                  <div className="space-y-3 pt-6 border-t border-[#2A2A2F]">
                    {tier.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3 text-xs text-[#FAFAFA]">
                        <Check className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </div>
                    ))}

                    {tier.lockedFeatures && tier.lockedFeatures.length > 0 && (
                      <div className="pt-3 mt-3 border-t border-[#2A2A2F]/60 space-y-2.5">
                        {tier.lockedFeatures.map((locked, lIdx) => (
                          <div key={lIdx} className="flex items-start gap-3 text-xs text-slate-500">
                            <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
                            <span>{locked}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => handleSubscribe(tier.id)}
                  disabled={loadingPlan === tier.id}
                  className={`mt-8 w-full py-3.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                    isCurrentPlan
                      ? 'bg-[#1A1A1D] text-[#A1A1AA] border border-[#2A2A2F] cursor-not-allowed'
                      : tier.highlight
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md'
                      : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
                  }`}
                >
                  {loadingPlan === tier.id ? (
                    <>
                      <div className="w-3 h-3 rounded-full bg-blue-600 flex items-center justify-center text-[7px] font-black text-white animate-spin">P</div> Redirecting...
                    </>
                  ) : isCurrentPlan ? (
                    'Active Plan'
                  ) : (
                    <>
                      <Zap className="w-4 h-4" /> Start 14-Day Free Trial
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Trust Badges */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-center pt-16 border-t border-[#2A2A2F]">
          <div className="p-6 rounded-2xl bg-[#121214] border border-[#2A2A2F]">
            <Star className="w-6 h-6 text-amber-400 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-white">30-Second Google Review Flow</h4>
            <p className="text-xs text-[#A1A1AA] mt-2 leading-relaxed">Automatically texts happy customers right after a job wraps up so you outrank local competitors on Google Maps.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#121214] border border-[#2A2A2F]">
            <Repeat className="w-6 h-6 text-emerald-400 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-white">Automated 6–12 Month Rebooking</h4>
            <p className="text-xs text-[#A1A1AA] mt-2 leading-relaxed">Upload your past client list once. Pathu.Ai follows up automatically for seasonal tune-ups and repeat jobs.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#121214] border border-[#2A2A2F]">
            <PhoneCall className="w-6 h-6 text-blue-500 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-white">Seamless 24/7 Voice Upgrade</h4>
            <p className="text-xs text-[#A1A1AA] mt-2 leading-relaxed">Upgrade anytime with one click to unlock Ruth, your 24/7 AI voice receptionist that answers missed calls.</p>
          </div>
        </div>

      </div>
    </div>
  );
}