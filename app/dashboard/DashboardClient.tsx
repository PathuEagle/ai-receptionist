'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { 
  Phone, AlertCircle, CheckCircle, PhoneMissed, 
  FileText, Star, Send, Sparkles, DollarSign,
  Globe, AlertTriangle, Share2, Camera, X, Settings, LogOut, User, Lock, Loader2
} from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function DashboardClient({ initialLeads, initialCalls, userSettings: serverSettings }: { initialLeads: any[]; initialCalls: any[]; userSettings: any }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'leads' | 'social' | 'reviews'>('leads');
  const [aiOutput, setAiOutput] = useState<{ [key: string]: any }>({});
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>('Contractor');
  const [settings, setSettings] = useState<any>(serverSettings);
  const [isInitializing, setIsInitializing] = useState(!serverSettings);

  // Fetch active user and company settings on load to guarantee proper state sync
  useEffect(() => {
    async function loadUserData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user?.email) {
          setUserEmail(user.email);
          const { data: userRecord } = await supabase
            .from('company_settings')
            .select('*')
            .eq('user_id', user.id)
            .single();
          
          if (userRecord) {
            setSettings(userRecord);
          }
        }
      } catch (err: any) {
        console.error("Failed to load user settings:", err.message);
      } finally {
        setIsInitializing(false);
      }
    }

    if (!serverSettings) {
      loadUserData();
    }
  }, [serverSettings]);

  // Subscription and Tier checks based on loaded settings
  const status = settings?.subscription_status || 'inactive';
  const tier = settings?.subscription_tier || 'free';
  const isActive = status === 'active' || status === 'trialing';

  // Permission hierarchy enforcement (Fixed: defined correctly inside component scope)
  const isStarterAllowed = isActive && ['starter', 'pro', 'elite'].includes(tier);
  const isProAllowed = isActive && ['pro', 'elite'].includes(tier);
  const isEliteAllowed = isActive && tier === 'elite';

  const [reviewInput, setReviewInput] = useState({ name: '', rating: '5', text: '' });
  const [socialInput, setSocialInput] = useState({ jobNotes: '', trade: settings?.trade_specialty || 'General Contracting' });
  const [reviewDraft, setReviewDraft] = useState('');
  const [socialDraft, setSocialDraft] = useState('');

  const clientBrand = settings?.company_name || "Your Company";
  const aiAssistantName = settings?.ai_name || "The Assistant"; 
  const baseDiagnosticFee = settings?.base_dispatch_fee || 89;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleGenerateSMS = async (lead: any) => {
    if (!isStarterAllowed) {
      setErrorMessage("Smart Triage SMS requires an active Starter, Pro, or Elite subscription plan.");
      return;
    }

    setLoadingAction(`sms-${lead.id}`);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'missed_call_sms',
          payload: {
            callerName: lead.caller_name,
            issue: lead.issue_description || lead.issue,
            businessName: clientBrand,
            aiName: aiAssistantName
          }
        })
      });
      const data = await res.json();
      if (data.error) {
        setErrorMessage(String(data.error));
        return;
      }
      setAiOutput(prev => ({ ...prev, [`sms-${lead.id}`]: data.result }));
    } catch (error: any) {
      setErrorMessage("Frontend Error: " + String(error.message));
    } finally {
      setLoadingAction(null);
    }
  };

  const handleGenerateQuote = async (lead: any) => {
    if (!isStarterAllowed) {
      setErrorMessage("AI Quoting Engine requires an active Starter, Pro, or Elite subscription plan.");
      return;
    }

    setLoadingAction(`quote-${lead.id}`);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_quote',
          payload: { 
            description: lead.issue_description || lead.issue, 
            trade: settings?.trade_specialty || 'General', 
            urgency: lead.urgency,
            baseFee: baseDiagnosticFee
          }
        })
      });
      const data = await res.json();
      if (data.error) {
        setErrorMessage(String(data.error));
        return;
      }
      setAiOutput(prev => ({ ...prev, [`quote-${lead.id}`]: data.result }));
    } catch (error: any) {
      setErrorMessage("Frontend Error: " + String(error.message));
    } finally {
      setLoadingAction(null);
    }
  };

  const handleGenerateSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProAllowed) {
      setErrorMessage("The Social Media Generator requires a Pro or Elite subscription plan.");
      return;
    }

    setLoadingAction('social-draft');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'social_post',
          payload: { jobDescription: socialInput.jobNotes, trade: socialInput.trade, businessName: clientBrand }
        })
      });
      const data = await res.json();
      if (data.error) {
        setErrorMessage(String(data.error));
        return;
      }
      setSocialDraft(String(data.result));
    } catch (error: any) {
      setErrorMessage("Frontend Error: " + String(error.message));
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDraftReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProAllowed) {
      setErrorMessage("The Review Assistant requires a Pro or Elite subscription plan.");
      return;
    }

    setLoadingAction('review-draft');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply_review',
          payload: { customerName: reviewInput.name, rating: reviewInput.rating, reviewText: reviewInput.text, businessName: clientBrand, aiName: aiAssistantName }
        })
      });
      const data = await res.json();
      if (data.error) {
        setErrorMessage(String(data.error));
        return;
      }
      setReviewDraft(String(data.result));
    } catch (error: any) {
      setErrorMessage("Frontend Error: " + String(error.message));
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSendLiveSMS = async (leadId: string, phone: string, message: string) => {
    if (!isStarterAllowed) {
      setErrorMessage("Sending live SMS messages requires an active subscription.");
      return;
    }

    setLoadingAction(`send-sms-${leadId}`);
    try {
      const res = await fetch('/api/twilio/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: phone, message: message })
      });
      const data = await res.json();
      if (data.error) {
        setErrorMessage(data.error);
      } else {
        alert('Live SMS successfully sent to customer!');
      }
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  const totalCalls = initialCalls?.length || 0;
  const totalLeads = initialLeads?.length || 0;
  const emergencies = initialCalls?.filter((c: any) => c.is_emergency).length || 0;
  const missedCalls = initialCalls?.filter((c: any) => c.status === 'missed' || c.status === 'voicemail').length || 1;

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-200 flex items-center justify-center font-sans">
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-6 py-4 rounded-2xl shadow-2xl">
          <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
          <span className="text-sm font-bold text-white tracking-wide">Loading workspace permissions...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans p-6 md:p-10 relative">
      
      {errorMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md bg-rose-500 text-white p-4 rounded-2xl shadow-2xl flex items-start justify-between gap-4 border border-rose-400">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-200" />
            <div>
              <h4 className="font-bold text-sm">System Notification</h4>
              <p className="text-xs text-rose-100 mt-1">{errorMessage}</p>
            </div>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-rose-600 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Header section with active user email displayed */}
        <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <span className="text-xl font-black text-white">P</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Pathu.Ai</h1>
              <p className="text-slate-400 text-sm mt-0.5 flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-cyan-400" /> 
                <span className="text-cyan-300 font-mono text-xs">{userEmail}</span> ({clientBrand})
                <span className="ml-2 px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] uppercase font-bold rounded-full tracking-wider">
                  {tier} tier
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => setActiveTab('leads')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'leads' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' : 'bg-[#0F172A] border border-slate-800 text-slate-400 hover:text-white'}`}>Leads Pipeline</button>
            <button onClick={() => setActiveTab('social')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'social' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' : 'bg-[#0F172A] border border-slate-800 text-slate-400 hover:text-white'}`}>Social Engine</button>
            <button onClick={() => setActiveTab('reviews')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === 'reviews' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' : 'bg-[#0F172A] border border-slate-800 text-slate-400 hover:text-white'}`}>Review AI</button>
            
            <a href="/pricing" className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold transition-all mx-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isActive ? 'Manage Plan' : 'Upgrade'}</span>
            </a>

            <div className="hidden sm:block w-px h-8 bg-slate-800"></div>

            <div className="hidden sm:flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono text-slate-300">AI Online</span>
            </div>

            <Link 
              href="/dashboard/settings" 
              className="p-2 bg-slate-900/80 border border-slate-800 rounded-xl hover:bg-slate-800 hover:border-slate-700 transition-all group shadow-sm flex items-center justify-center"
              title="Account Settings"
            >
              <Settings className="w-5 h-5 text-slate-400 group-hover:text-cyan-400 transition-colors group-hover:rotate-45 duration-300" />
            </Link>

            <button 
              onClick={handleLogout}
              className="p-2 bg-slate-900/80 border border-slate-800 rounded-xl hover:bg-rose-500/20 hover:border-rose-500/30 transition-all group shadow-sm flex items-center justify-center"
              title="Log Out"
            >
              <LogOut className="w-5 h-5 text-slate-400 group-hover:text-rose-400 transition-colors duration-300" />
            </button>
          </div>
        </header>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between text-slate-400"><span className="text-xs font-semibold uppercase tracking-wider">Total Inbound</span><Phone className="w-5 h-5 text-cyan-400" /></div>
            <div className="text-3xl font-black text-white mt-3">{totalCalls}</div>
          </div>
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between text-slate-400"><span className="text-xs font-semibold uppercase tracking-wider">Leads Captured</span><CheckCircle className="w-5 h-5 text-emerald-400" /></div>
            <div className="text-3xl font-black text-white mt-3">{totalLeads}</div>
          </div>
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between text-rose-400"><span className="text-xs font-semibold uppercase tracking-wider">Emergencies</span><AlertCircle className="w-5 h-5 text-rose-400" /></div>
            <div className="text-3xl font-black text-rose-400 mt-3">{emergencies}</div>
          </div>
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between text-amber-400"><span className="text-xs font-semibold uppercase tracking-wider">Missed Recovered</span><PhoneMissed className="w-5 h-5 text-amber-400" /></div>
            <div className="text-3xl font-black text-amber-400 mt-3">{missedCalls}</div>
          </div>
        </div>

        {activeTab === 'leads' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">Live Lead Pipeline</h2>
            <div className="grid grid-cols-1 gap-4">
              {initialLeads.map((lead: any) => (
                <div key={lead.id} className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 transition-all shadow-xl">
                  <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-lg text-white">{lead.caller_name || 'Caller'}</span>
                        <span className="text-xs text-slate-400 font-mono bg-slate-800/50 px-2 py-1 rounded-md">{lead.caller_phone}</span>
                        {lead.urgency === 'emergency' && <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">Sys Emergency</span>}
                      </div>
                      <p className="text-slate-300 text-sm mt-2 flex items-start gap-2">
                        <PhoneMissed className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" /> 
                        <span className="italic">"{lead.issue_description || lead.issue}"</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                      <button onClick={() => handleGenerateSMS(lead)} disabled={loadingAction === `sms-${lead.id}`} className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-bold transition-all shadow-lg shadow-amber-900/10">
                        <Sparkles className="w-4 h-4" />{loadingAction === `sms-${lead.id}` ? 'Analyzing...' : 'Smart Triage SMS'}
                      </button>
                      <button onClick={() => handleGenerateQuote(lead)} disabled={loadingAction === `quote-${lead.id}`} className="flex items-center gap-1.5 px-4 py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-xl text-xs font-bold transition-all">
                        <FileText className="w-4 h-4" />{loadingAction === `quote-${lead.id}` ? 'Calculating...' : 'Create AI Quote'}
                      </button>
                    </div>
                  </div>

                  {aiOutput[`sms-${lead.id}`] && (
                    <div className="mt-6 pt-6 border-t border-slate-800 space-y-4">
                      <div className="flex flex-wrap gap-2 mb-4">
                        <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300">
                          <Globe className="w-3.5 h-3.5 text-blue-400" />
                          Detected: <span className="text-white">{String(aiOutput[`sms-${lead.id}`]?.detectedLanguage || 'Unknown')}</span>
                        </div>
                        
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest ${
                          aiOutput[`sms-${lead.id}`]?.urgencyTag === 'EMERGENCY' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          aiOutput[`sms-${lead.id}`]?.urgencyTag === 'HOSTILE' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                          'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {String(aiOutput[`sms-${lead.id}`]?.urgencyTag || 'STANDARD')}
                        </div>
                      </div>

                      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                        <p className="text-xs text-slate-400 mb-2 uppercase tracking-widest font-bold flex items-center gap-2">
                          <Sparkles className="w-3 h-3 text-amber-400" /> Native Response Draft
                        </p>
                        <p className="text-sm text-slate-200">{String(aiOutput[`sms-${lead.id}`]?.smsDraft || '')}</p>
                      </div>

                      <button 
                        onClick={() => handleSendLiveSMS(lead.id, lead.caller_phone, aiOutput[`sms-${lead.id}`]?.smsDraft)}
                        disabled={loadingAction === `send-sms-${lead.id}`}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20"
                      >
                        <Send className="w-3.5 h-3.5" /> 
                        {loadingAction === `send-sms-${lead.id}` ? 'Sending Live Text...' : 'Send Live SMS via Twilio'}
                      </button>

                      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                        <p className="text-xs text-slate-400 mb-2 uppercase tracking-widest font-bold flex items-center gap-2">
                          <AlertCircle className="w-3 h-3 text-cyan-400" /> Dispatcher Summary (English)
                        </p>
                        <p className="text-sm text-slate-200">{String(aiOutput[`sms-${lead.id}`]?.translatedSummaryForDispatcher || '')}</p>
                      </div>
                    </div>
                  )}

                  {aiOutput[`quote-${lead.id}`] && (
                    <div className="mt-6 pt-6 border-t border-slate-800 space-y-4">
                      <div className="flex justify-between items-center text-xs font-bold text-cyan-400 uppercase tracking-widest">
                        <span className="flex items-center gap-2"><DollarSign className="w-4 h-4" /> {String(aiOutput[`quote-${lead.id}`]?.title || 'Estimate')}</span>
                        <span className="text-white text-base">${String(aiOutput[`quote-${lead.id}`]?.total || '0')}</span>
                      </div>
                      <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-2">
                        {Array.isArray(aiOutput[`quote-${lead.id}`]?.lineItems) && aiOutput[`quote-${lead.id}`].lineItems.map((item: any, idx: number) => (
                          <div key={idx} className="flex justify-between text-sm text-slate-300 border-b border-slate-800/80 pb-2 last:border-0 last:pb-0">
                            <span>{String(item.item || 'Item')}</span><span className="font-mono text-slate-400">${String(item.cost || '0')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'social' && (
          isProAllowed ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2"><Share2 className="w-5 h-5 text-cyan-400" /> Social Post Generator</h2>
                  <p className="text-sm text-slate-400 mt-2">Turn a quick job note into a ready-to-post, highly converting social media caption.</p>
                </div>

                <form onSubmit={handleGenerateSocial} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Trade Speciality</label>
                    <input type="text" value={socialInput.trade} onChange={(e) => setSocialInput({ ...socialInput, trade: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Job Notes / Problem Solved</label>
                    <textarea rows={4} required placeholder="e.g., Replaced a 15-year old rusted water heater that was leaking all over the basement with a new tankless system in 4 hours." value={socialInput.jobNotes} onChange={(e) => setSocialInput({ ...socialInput, jobNotes: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all resize-none" />
                  </div>
                  <button type="submit" disabled={loadingAction === 'social-draft'} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-cyan-900/30 flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4" />{loadingAction === 'social-draft' ? 'Generating Content...' : 'Generate SEO Post'}
                  </button>
                </form>
              </div>

              <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2"><Camera className="w-4 h-4" /> Generated Output</h3>
                {socialDraft ? (
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex-1 relative group">
                    <button onClick={() => navigator.clipboard.writeText(socialDraft)} className="absolute top-4 right-4 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">Copy Text</button>
                    <p className="text-slate-200 text-sm whitespace-pre-wrap leading-relaxed">{socialDraft}</p>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/50">
                    <Share2 className="w-10 h-10 text-slate-700 mb-4" />
                    <p className="text-slate-500 text-sm font-medium">Input your job notes and hit generate to create a social media caption.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-16 text-center space-y-4 max-w-xl mx-auto shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Social Engine Locked (Pro & Elite Feature)</h3>
              <p className="text-slate-400 text-sm">Upgrade to the Closing Engine (Pro) or Command Center (Elite) tier to unlock the automated Social Media Content Generator.</p>
              <a href="/pricing" className="inline-block bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm transition-all shadow-lg shadow-amber-400/20">Upgrade Now</a>
            </div>
          )
        )}

        {activeTab === 'reviews' && (
          isProAllowed ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2"><Star className="w-5 h-5 text-amber-400" /> Review Assistant</h2>
                  <p className="text-sm text-slate-400 mt-2">De-escalate bad reviews or thank loyal customers with the perfect tone.</p>
                </div>

                <form onSubmit={handleDraftReview} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Customer Name</label>
                      <input type="text" required placeholder="John Doe" value={reviewInput.name} onChange={(e) => setReviewInput({ ...reviewInput, name: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Star Rating</label>
                      <select value={reviewInput.rating} onChange={(e) => setReviewInput({ ...reviewInput, rating: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all appearance-none">
                        <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                        <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                        <option value="3">⭐⭐⭐ (3 Stars)</option>
                        <option value="2">⭐⭐ (2 Stars)</option>
                        <option value="1">⭐ (1 Star - Complaint)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Review Content</label>
                    <textarea rows={4} required placeholder="Paste the customer's review here..." value={reviewInput.text} onChange={(e) => setReviewInput({ ...reviewInput, text: e.target.value })} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all resize-none" />
                  </div>
                  <button type="submit" disabled={loadingAction === 'review-draft'} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-cyan-900/30 flex items-center justify-center gap-2">
                    <Sparkles className="w-4 h-4" />{loadingAction === 'review-draft' ? 'Generating Reply...' : 'Draft AI Reply'}
                  </button>
                </form>
              </div>

              <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2"><Send className="w-4 h-4" /> Draft Output</h3>
                {reviewDraft ? (
                  <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex-1 relative group">
                    <button onClick={() => navigator.clipboard.writeText(reviewDraft)} className="absolute top-4 right-4 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">Copy Text</button>
                    <p className="text-slate-200 text-sm whitespace-pre-wrap leading-relaxed">{reviewDraft}</p>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/50">
                    <Star className="w-10 h-10 text-slate-700 mb-4" />
                    <p className="text-slate-500 text-sm font-medium">Submit the review details to generate a professional, context-aware reply.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-16 text-center space-y-4 max-w-xl mx-auto shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Review Assistant Locked (Pro & Elite Feature)</h3>
              <p className="text-slate-400 text-sm">Upgrade to the Closing Engine (Pro) or Command Center (Elite) tier to unlock the AI Review Responder Studio.</p>
              <a href="/pricing" className="inline-block bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm transition-all shadow-lg shadow-amber-400/20">Upgrade Now</a>
            </div>
          )
        )}
      </div>
    </div>
  );
}