'use client';

import React, { useState, useEffect } from 'react';
import { 
  Check, 
  Zap, 
  PhoneCall, 
  ShieldCheck, 
  Sparkles, 
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

const PRICING_TIERS = [
  {
    id: 'starter',
    name: 'Speed-to-Lead',
    stripeLabel: '(Starter Tier)',
    subtitle: 'Stop losing missed calls to the next guy on Google.',
    price: 97,
    highlight: false,
    badge: null,
    features: [
      'Instant Missed Call Text-Back',
      'Multi-Language AI Triage',
      'Emergency Sentiment Tagging',
      'Real-time Lead Pipeline Dashboard',
      'Pay-as-you-go voice ($0.15/min)'
    ],
  },
  {
    id: 'pro',
    name: 'Closing Engine',
    stripeLabel: '(Pro Tier)',
    subtitle: 'Automate your follow-ups and close dead quotes.',
    price: 297,
    highlight: true,
    badge: 'MOST POPULAR IN DC / METRO',
    features: [
      'Everything in Speed-to-Lead',
      'Day 2, 5, 10 Estimate Follow-ups',
      'AI Review Responder Studio',
      'Social Media Before/After Generator',
      'Custom Voice Calibration'
    ],
  },
  {
    id: 'elite',
    name: 'Command Center',
    stripeLabel: '(Elite Tier)',
    subtitle: 'Full CRM backend and automated invoicing.',
    price: 497,
    highlight: false,
    badge: 'MULTI-LOCATION',
    features: [
      'Everything in Closing Engine',
      'Multi-Location Dispatch Dashboard',
      'Custom PDF Pricebook AI Ingestion',
      'Custom CRM Webhook Integration',
      'Dedicated Account Engineer'
    ],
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

    // Enforce cancellation before switching/upgrading active plans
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
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          businessId: 'demo-contractor-001',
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
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans p-6 md:p-12 relative overflow-hidden pb-32">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-cyan-500/10 via-blue-600/5 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header navigation */}
        <div className="flex items-center justify-between pb-8">
          <a
            href="/dashboard"
            className="flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </a>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-slate-400">14-Day Free Trial Available</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-800/40 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" /> High-ROI Trade Infrastructure
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            Stop Losing $1,000+ Jobs to Missed Calls.
          </h1>
          <p className="text-slate-400 mt-4 text-base leading-relaxed">
            Traditional marketing agencies charge thousands for basic automation. One saved water heater repair or emergency HVAC dispatch covers your Pathu.Ai membership for the entire month.
          </p>
        </div>

        {/* Error / Active Sub Warning Banner */}
        {errorMessage && (
          <div className="max-w-xl mx-auto mb-10 bg-rose-500/10 border border-rose-500/20 p-5 rounded-2xl flex items-start gap-3 text-rose-300 text-sm shadow-xl">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1 space-y-3">
              <p>{errorMessage}</p>
              {isActiveSub && (
                <button 
                  onClick={handleCancelSubscription}
                  disabled={loadingPlan === 'cancelling'}
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition-colors shadow-md cursor-pointer disabled:opacity-50"
                >
                  {loadingPlan === 'cancelling' ? 'Cancelling Subscription...' : 'Cancel Active Subscription'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Pricing Tiers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PRICING_TIERS.map((tier) => {
            const isCurrentPlan = currentTier === tier.id && isActiveSub;

            return (
              <div
                key={tier.id}
                className={`rounded-3xl p-8 flex flex-col justify-between transition-all relative ${
                  isCurrentPlan
                    ? 'bg-[#0F172A] border-2 border-cyan-400 ring-4 ring-cyan-500/20 shadow-[0_0_35px_rgba(34,211,238,0.25)] md:-translate-y-2'
                    : tier.highlight
                    ? 'bg-[#0F172A] border-2 border-cyan-500/80 shadow-[0_0_35px_rgba(34,211,238,0.15)] md:-translate-y-2'
                    : 'bg-[#0F172A]/70 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {isCurrentPlan ? (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-cyan-400 text-slate-950 font-black text-[10px] tracking-widest px-3.5 py-1 rounded-full uppercase shadow-md whitespace-nowrap">
                    Current Active Plan
                  </div>
                ) : tier.badge ? (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black text-[10px] tracking-widest px-3.5 py-1 rounded-full uppercase shadow-md whitespace-nowrap">
                    {tier.badge}
                  </div>
                ) : null}

                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                    <span className="text-xs font-mono text-cyan-400/80">{tier.stripeLabel}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 min-h-[36px]">{tier.subtitle}</p>

                  <div className="mt-6 mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black text-white">${tier.price}</span>
                      <span className="text-sm font-semibold text-slate-400">/ month</span>
                    </div>
                    <span className="text-[11px] font-mono text-cyan-400">Includes 14-day free trial</span>
                  </div>

                  <div className="space-y-3 pt-6 border-t border-slate-800/80">
                    {tier.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3 text-xs text-slate-300">
                        <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleSubscribe(tier.id)}
                  disabled={loadingPlan === tier.id}
                  className={`mt-8 w-full py-3.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
                    isCurrentPlan
                      ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                      : tier.highlight
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg shadow-amber-400/20'
                      : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-900/30'
                  }`}
                >
                  {loadingPlan === tier.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Redirecting...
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

        {/* Competitive Analysis Vertical Matrix */}
        <div className="mt-32">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">The Pathu.Ai Competitive Advantage</h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">See how our purpose-built AI infrastructure compares to the overpriced retainers charged by traditional home service marketing agencies.</p>
          </div>

          <div className="bg-[#0F172A] border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="grid grid-cols-3 bg-slate-900/80 border-b border-slate-800 p-6 md:p-8">
              <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">Platform Feature</div>
              <div className="text-sm md:text-base font-black text-cyan-400 uppercase tracking-widest text-center flex items-center justify-center gap-2">
                <span className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-xs">P</span>
                Pathu.Ai
              </div>
              <div className="text-sm md:text-base font-bold text-slate-500 uppercase tracking-widest text-center">Traditional Agencies</div>
            </div>

            <div className="divide-y divide-slate-800/60">
              <div className="grid grid-cols-3 p-6 md:p-8 items-center hover:bg-slate-800/20 transition-colors">
                <div className="text-white font-medium text-sm md:text-base">Missed Call Text-Back</div>
                <div className="flex justify-center"><CheckCircle className="w-6 h-6 text-emerald-500" /></div>
                <div className="text-center text-slate-400 font-mono text-sm">$500/mo add-on</div>
              </div>
              
              <div className="grid grid-cols-3 p-6 md:p-8 items-center bg-slate-900/20 hover:bg-slate-800/20 transition-colors">
                <div className="text-white font-medium text-sm md:text-base">Multi-Language AI Triage <span className="block text-xs text-slate-500 mt-1">Native Spanish/English translation</span></div>
                <div className="flex justify-center"><CheckCircle className="w-6 h-6 text-emerald-500" /></div>
                <div className="flex justify-center"><XCircle className="w-6 h-6 text-rose-500/30" /></div>
              </div>

              <div className="grid grid-cols-3 p-6 md:p-8 items-center hover:bg-slate-800/20 transition-colors">
                <div className="text-white font-medium text-sm md:text-base">Emergency Sentiment Tagging <span className="block text-xs text-slate-500 mt-1">Instantly flags hostile or urgent leads</span></div>
                <div className="flex justify-center"><CheckCircle className="w-6 h-6 text-emerald-500" /></div>
                <div className="flex justify-center"><XCircle className="w-6 h-6 text-rose-500/30" /></div>
              </div>

              <div className="grid grid-cols-3 p-6 md:p-8 items-center bg-slate-900/20 hover:bg-slate-800/20 transition-colors">
                <div className="text-white font-medium text-sm md:text-base">Estimate Follow-Up Sequences <span className="block text-xs text-slate-500 mt-1">Automated day 2, 5, and 10 touchpoints</span></div>
                <div className="flex justify-center"><CheckCircle className="w-6 h-6 text-emerald-500" /></div>
                <div className="text-center text-slate-400 font-mono text-sm">$700/mo add-on</div>
              </div>

              <div className="grid grid-cols-3 p-6 md:p-8 items-center hover:bg-slate-800/20 transition-colors">
                <div className="text-white font-medium text-sm md:text-base">Automated Social Media Generator <span className="block text-xs text-slate-500 mt-1">Turn job notes into SEO posts</span></div>
                <div className="flex justify-center"><CheckCircle className="w-6 h-6 text-emerald-500" /></div>
                <div className="flex justify-center"><XCircle className="w-6 h-6 text-rose-500/30" /></div>
              </div>

              <div className="grid grid-cols-3 p-6 md:p-8 items-center bg-slate-900/40">
                <div className="text-white font-bold bg-cyan-950/40 border border-cyan-900/50 inline-block px-4 py-2 rounded-xl text-sm">Full Command Center Setup</div>
                <div className="text-center text-cyan-400 font-black text-xl">$497/mo Total</div>
                <div className="text-center text-rose-400 font-bold text-lg line-through opacity-70">$3,000+/mo Total</div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-center pt-16 border-t border-slate-800/60">
          <div className="p-6 rounded-2xl bg-[#0F172A]/40 border border-slate-800/60">
            <ShieldCheck className="w-6 h-6 text-cyan-400 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-white">Bank-Grade Encryption</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">Processed securely through Stripe. Your data and client lists are never shared. Cancel anytime in 1 click.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#0F172A]/40 border border-slate-800/60">
            <PhoneCall className="w-6 h-6 text-amber-400 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-white">No Hardware Required</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">Runs entirely in the cloud. Forwards calls seamlessly from your existing carrier phone number to your AI brain.</p>
          </div>
          <div className="p-6 rounded-2xl bg-[#0F172A]/40 border border-slate-800/60">
            <Sparkles className="w-6 h-6 text-emerald-400 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-white">Trained on Trade Scenarios</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">Pre-tuned out of the box for burst pipes, refrigerant leaks, electrical hazards, and estimate workflows.</p>
          </div>
        </div>

      </div>
    </div>
  );
}