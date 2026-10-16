'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import { Phone, Building, Briefcase, Calendar, Star, ArrowRight, Repeat, Sparkles } from 'lucide-react';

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
      <div className="min-h-screen bg-[#060B14] text-white flex items-center justify-center font-sans">
        <div className="flex items-center gap-3.5 bg-[#0E1726] border border-[#1E293B] px-6 py-4 rounded-2xl shadow-2xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-[#00D2FF] flex items-center justify-center text-white font-black animate-spin">P</div>
          <span className="text-sm font-bold text-white">Loading your workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060B14] text-white font-sans p-6 md:p-12 flex items-center justify-center relative overflow-hidden">
      {/* EchelonX Light Beam & Horizon Grid */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[3px] h-[360px] bg-gradient-to-b from-[#00D2FF] via-[#00D2FF]/40 to-transparent blur-[2px] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-[#00D2FF]/10 blur-[130px] pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10 items-start">
        
        {/* Form Column */}
        <div className="lg:col-span-7 bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-8 shadow-2xl">
          <div className="mb-8">
            <Link href="/dashboard" className="inline-flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-[#00D2FF] flex items-center justify-center font-black text-white text-sm">P</div>
              <span className="text-base font-black text-white">Pathu <span className="text-[#00D2FF]">AI</span></span>
            </Link>
            <div className="block">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00D2FF]/15 border border-[#00D2FF]/30 text-[#00D2FF] text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Workspace Configuration
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Configure Your <span className="text-[#00D2FF]">Business Line</span>
            </h1>
            <p className="text-slate-400 text-xs mt-1">Set up your company details, review destinations, and your team's custom calendar booking link.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Company Name</label>
              <div className="relative">
                <Building className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Apex Plumbing & Heating" 
                  className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Assigned Business Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. +13019006449" 
                  className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">Must match your active Telnyx inbound number format.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Trade / Specialty</label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <select 
                    value={tradeSpecialty}
                    onChange={(e) => setTradeSpecialty(e.target.value)}
                    className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 pl-11 text-sm text-white focus:outline-none focus:border-[#00D2FF] transition-colors appearance-none"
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
                <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Rebook Cycle</label>
                <div className="relative">
                  <Repeat className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <select 
                    value={rebookIntervalMonths}
                    onChange={(e) => setRebookIntervalMonths(Number(e.target.value))}
                    className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 pl-11 text-sm text-white focus:outline-none focus:border-[#00D2FF] transition-colors appearance-none"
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
                  className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">Included in post-job text messages to capture 5-star Google reviews.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Your Company Booking / Calendar Link</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                <input 
                  type="url" 
                  value={bookingUrl}
                  onChange={(e) => setBookingUrl(e.target.value)}
                  placeholder="https://cal.com/your-company or your calendar link" 
                  className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">Your clients will use this link when booking service appointments via Ruth's texts and calls.</p>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 bg-[#00D2FF] hover:bg-[#38E0FF] disabled:opacity-50 text-slate-950 font-black rounded-lg transition-all flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(0,210,255,0.3)] mt-6 cursor-pointer"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[10px] font-black text-white animate-spin">P</div> Saving Settings...
                </div>
              ) : (
                <>Save Settings & Launch Dashboard <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>

        {/* Live Preview Column */}
        <div className="lg:col-span-5 bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#00D2FF] uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> Live Client SMS Preview
          </div>
          <p className="text-xs text-slate-400">This is how your company's calendar and review links will appear in automated texts sent to your homeowners:</p>
          
          <div className="bg-[#060B14] border border-[#1E293B] rounded-xl p-4 space-y-3 font-mono text-xs">
            <div className="text-slate-500 text-[10px]">SMS • Post-Job Review Prompt</div>
            <p className="text-slate-200 leading-relaxed font-sans">
              "Hi Sam! Thanks for choosing <span className="text-[#00D2FF] font-semibold">{companyName || 'Apex Plumbing'}</span> today. Would you take 30 seconds to leave us a quick Google review? It helps our small team out immensely: <span className="text-[#00D2FF] underline break-all">{googleReviewUrl || 'https://g.page/r/review'}</span>"
            </p>
          </div>

          <div className="bg-[#060B14] border border-[#1E293B] rounded-xl p-4 space-y-3 font-mono text-xs">
            <div className="text-slate-500 text-[10px]">Automated Rebook & Voice Call SMS</div>
            <p className="text-slate-200 leading-relaxed font-sans">
              "Hi Sam, thanks for calling <span className="text-[#00D2FF] font-semibold">{companyName || 'Apex Plumbing'}</span>! Book your service time directly on our calendar here: <span className="text-[#00D2FF] underline break-all">{bookingUrl || 'https://cal.com/your-company'}</span>"
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}