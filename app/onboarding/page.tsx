'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { Phone, Building, Briefcase, Calendar, Star, ArrowRight, Loader2, Repeat, Sparkles } from 'lucide-react';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export default function OnboardingPage() {
  const [companyName, setCompanyName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [tradeSpecialty, setTradeSpecialty] = useState('Plumbing');
  const [bookingUrl, setBookingUrl] = useState('');
  const [googleReviewUrl, setGoogleReviewUrl] = useState('');
  const [rebookIntervalMonths, setRebookIntervalMonths] = useState(6);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function getUserAndSettings() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUserId(user.id);

      const { data: settings } = await supabase
        .from('company_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (settings) {
        setCompanyName(settings.company_name || '');
        setPhoneNumber(settings.phone_number || '');
        setTradeSpecialty(settings.trade_specialty || 'Plumbing');
        setBookingUrl(settings.booking_url || '');
        setGoogleReviewUrl(settings.google_review_url || '');
        setRebookIntervalMonths(settings.rebook_interval_months || 6);
      }
      setFetching(false);
    }
    getUserAndSettings();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('company_settings')
        .update({ 
          company_name: companyName, 
          phone_number: phoneNumber, 
          trade_specialty: tradeSpecialty,
          booking_url: bookingUrl.trim() || null,
          google_review_url: googleReviewUrl.trim() || null,
          rebook_interval_months: Number(rebookIntervalMonths)
        })
        .eq('user_id', userId);

      if (error) throw error;

      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);
      alert('Failed to save settings: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA] flex items-center justify-center font-sans">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black animate-spin">P</div>
          <span className="text-sm font-medium text-[#A1A1AA]">Loading your workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA] font-sans p-6 md:p-12 flex items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-blue-600/10 via-cyan-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10 items-start">
        
        {/* Form Column */}
        <div className="lg:col-span-7 bg-[#121214] border border-[#2A2A2F] rounded-2xl p-8 shadow-2xl">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1D] border border-[#2A2A2F] text-[#60A5FA] text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Workspace Setup
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Configure Your Business Line</h1>
            <p className="text-[#A1A1AA] text-xs mt-1">This information personalizes your review requests and rebooking text messages.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Company Name</label>
              <div className="relative">
                <Building className="absolute left-4 top-3.5 w-4 h-4 text-[#A1A1AA]" />
                <input 
                  type="text" 
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Apex Plumbing & Heating" 
                  className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-[#A1A1AA] focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Assigned Business Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 w-4 h-4 text-[#A1A1AA]" />
                <input 
                  type="text" 
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. +13019006449" 
                  className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-[#A1A1AA] focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>
              <p className="text-xs text-[#A1A1AA] mt-1">Must match your active Telnyx inbound number format.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Trade / Specialty</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-3.5 w-4 h-4 text-[#A1A1AA]" />
                  <select 
                    value={tradeSpecialty}
                    onChange={(e) => setTradeSpecialty(e.target.value)}
                    className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 pl-11 text-sm text-white focus:outline-none focus:border-blue-600 transition-colors appearance-none"
                  >
                    <option value="Plumbing">Plumbing</option>
                    <option value="HVAC">HVAC</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Roofing">Roofing</option>
                    <option value="General Home Services">General Home Services</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Rebook Cycle</label>
                <div className="relative">
                  <Repeat className="absolute left-4 top-3.5 w-4 h-4 text-[#A1A1AA]" />
                  <select 
                    value={rebookIntervalMonths}
                    onChange={(e) => setRebookIntervalMonths(Number(e.target.value))}
                    className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 pl-11 text-sm text-white focus:outline-none focus:border-blue-600 transition-colors appearance-none"
                  >
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months</option>
                    <option value={9}>9 Months</option>
                    <option value={12}>12 Months</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">Google Business Review Link</label>
              <div className="relative">
                <Star className="absolute left-4 top-3.5 w-4 h-4 text-amber-400" />
                <input 
                  type="url" 
                  required
                  value={googleReviewUrl}
                  onChange={(e) => setGoogleReviewUrl(e.target.value)}
                  placeholder="https://g.page/r/your-shop/review" 
                  className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-[#A1A1AA] focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>
              <p className="text-xs text-[#A1A1AA] mt-1">Included in post-job text messages to capture 5-star Google reviews.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Cal.com Booking Link (Optional)</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-3.5 w-4 h-4 text-[#A1A1AA]" />
                <input 
                  type="url" 
                  value={bookingUrl}
                  onChange={(e) => setBookingUrl(e.target.value)}
                  placeholder="https://cal.com/your-team/service-call" 
                  className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-[#A1A1AA] focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>
              <p className="text-xs text-[#A1A1AA] mt-1">Included in rebooking texts and AI voice receptionist SMS links.</p>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm mt-6 cursor-pointer"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-white flex items-center justify-center text-[10px] font-black text-blue-600 animate-spin">P</div> Saving Settings...
                </div>
              ) : (
                <>Save Settings & Launch Dashboard <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>

        {/* Live Preview Column */}
        <div className="lg:col-span-5 bg-[#121214] border border-[#2A2A2F] rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#60A5FA] uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> Live SMS Preview
          </div>
          <p className="text-xs text-[#A1A1AA]">This is exactly what your customers will receive after a completed service call:</p>
          
          <div className="bg-[#0A0A0B] border border-[#2A2A2F] rounded-xl p-4 space-y-3 font-mono text-xs">
            <div className="text-slate-500 text-[10px]">SMS • Just Now</div>
            <p className="text-slate-200 leading-relaxed font-sans">
              "Hi Sam! Thanks for choosing <span className="text-cyan-400 font-semibold">{companyName || 'Apex Plumbing'}</span> today. Would you take 30 seconds to leave us a quick Google review? It helps our small team out immensely: <span className="text-blue-400 underline break-all">{googleReviewUrl || 'https://g.page/r/review'}</span>"
            </p>
          </div>

          <div className="bg-[#0A0A0B] border border-[#2A2A2F] rounded-xl p-4 space-y-3 font-mono text-xs">
            <div className="text-slate-500 text-[10px]">Automated Rebook SMS • in {rebookIntervalMonths} months</div>
            <p className="text-slate-200 leading-relaxed font-sans">
              "Hi Sam, it's time for your {rebookIntervalMonths}-month check-up with <span className="text-cyan-400 font-semibold">{companyName || 'Apex Plumbing'}</span>! Book your tune-up in 30 seconds here: <span className="text-blue-400 underline break-all">{bookingUrl || 'https://cal.com/service'}</span>"
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}