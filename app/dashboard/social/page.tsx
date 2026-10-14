'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowLeft, Copy, Check, Loader2, Share2, Globe } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function SocialGeneratorPage() {
  const [tier, setTier] = useState<string>('free');
  const [trade, setTrade] = useState('HVAC');
  const [location, setLocation] = useState('Washington DC Metro');
  const [jobDescription, setJobDescription] = useState('');
  const [platform, setPlatform] = useState('facebook');
  
  const [loading, setLoading] = useState(false);
  const [captionOutput, setCaptionOutput] = useState('');
  const [hashtagOutput, setHashtagOutput] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('company_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setTier(data.subscription_tier || 'free');
        if (data.trade_specialty) setTrade(data.trade_specialty);
        if (data.locations && data.locations.length > 0) {
          setLocation(data.locations[0]);
        }
      }
    }
    loadData();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/ai/social-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription, platform, trade, location })
      });
      const data = await res.json();
      if (data.success) {
        setCaptionOutput(data.caption);
        setHashtagOutput(data.hashtags);
      } else {
        alert(data.error || 'Failed to generate social post.');
      }
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const fullText = `${captionOutput}\n\n${hashtagOutput}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Restrict access to Pro and Elite tiers
  if (tier === 'free' || tier === 'starter') {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-200 p-10 flex flex-col items-center justify-center text-center">
        <Sparkles className="w-12 h-12 text-amber-400 mb-4 animate-bounce" />
        <h1 className="text-2xl font-black text-white">Pro & Elite Feature</h1>
        <p className="text-slate-400 text-sm max-w-md mt-2 mb-6">
          The Social Media Content Generator is available exclusively on the Closing Engine (Pro) and Command Center (Elite) plans.
        </p>
        <Link href="/pricing" className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all">
          Upgrade to Pro
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-2">
              <Share2 className="w-4 h-4" /> Pro & Elite Suite
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">Social Media Content Generator</h1>
            <p className="text-slate-400 text-sm mt-1">Turn job site notes into SEO-optimized posts for Facebook, Instagram, and Nextdoor.</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all">
            <ArrowLeft className="w-4 h-4 text-cyan-400" /> Dashboard
          </Link>
        </div>

        {/* Generator Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Input Form */}
          <form onSubmit={handleGenerate} className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400" /> Job Details & Notes
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">What did you fix or install?</label>
              <textarea 
                rows={4}
                required
                placeholder="e.g., Replaced a leaking water heater in basement and upgraded expansion tank."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-white focus:border-cyan-500 outline-none transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Platform</label>
              <select 
                value={platform} 
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
              >
                <option value="facebook">Facebook Business Page</option>
                <option value="instagram">Instagram (Visual Caption)</option>
                <option value="nextdoor">Nextdoor Local Community Feed</option>
              </select>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-cyan-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Crafting Post...</> : <><Sparkles className="w-4 h-4" /> Generate Social Post</>}
            </button>
          </form>

          {/* Output Card */}
          <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-400" /> Generated Social Post
              </h2>
              <p className="text-xs text-slate-400">Copy and paste directly into your social scheduler along with your job site photo.</p>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 min-h-[180px] text-xs text-slate-200 leading-relaxed font-sans space-y-3">
                {captionOutput ? (
                  <>
                    <p className="whitespace-pre-line">{captionOutput}</p>
                    <p className="text-cyan-400 font-mono text-[11px]">{hashtagOutput}</p>
                  </>
                ) : (
                  <span className="text-slate-600 italic">Your generated social post will appear here...</span>
                )}
              </div>
            </div>

            {captionOutput && (
              <button 
                onClick={handleCopy}
                className="mt-6 w-full py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? <><Check className="w-4 h-4 text-emerald-400" /> Copied Caption & Hashtags!</> : <><Copy className="w-4 h-4 text-cyan-400" /> Copy Full Post</>}
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}