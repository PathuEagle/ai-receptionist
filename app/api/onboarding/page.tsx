'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { Phone, Building, Briefcase, Calendar, Star, ArrowRight, Loader2, Repeat } from 'lucide-react';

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

      // Fetch existing company settings if any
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
      // Direct upsert/update to company_settings to ensure reliable saving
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
      <div className="min-h-screen bg-[#0B1120] text-slate-200 flex items-center justify-center font-sans">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 flex items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(34,211,238,0.3)]">
            <span className="text-2xl font-black text-white">P</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Setup Your Review & Rebook Bot</h1>
          <p className="text-slate-400 text-sm mt-1">Configure your business details, review destination, and follow-up schedules.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Company Name</label>
            <div className="relative">
              <Building className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Apex Plumbing" 
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Assigned Business Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. +13019006449" 
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Must match your active Telnyx inbound number format.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Trade / Specialty</label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                <select 
                  value={tradeSpecialty}
                  onChange={(e) => setTradeSpecialty(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-11 text-sm text-white focus:outline-none focus:border-cyan-500 appearance-none"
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
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Rebook Cycle</label>
              <div className="relative">
                <Repeat className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                <select 
                  value={rebookIntervalMonths}
                  onChange={(e) => setRebookIntervalMonths(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-11 text-sm text-white focus:outline-none focus:border-cyan-500 appearance-none"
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
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Included in post-job text messages to capture 5-star Google reviews.</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Cal.com Booking Link (Optional)</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
              <input 
                type="url" 
                value={bookingUrl}
                onChange={(e) => setBookingUrl(e.target.value)}
                placeholder="https://cal.com/your-team/service-call" 
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 pl-11 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Included in rebooking texts and AI voice receptionist SMS links.</p>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/30 mt-6 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Save Settings & Launch Dashboard <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
      </div>
    </div>
  );
}