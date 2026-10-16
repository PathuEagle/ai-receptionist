'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { 
  Phone, AlertCircle, CheckCircle, PhoneMissed, 
  FileText, Star, Send, Sparkles, DollarSign,
  Globe, AlertTriangle, X, Settings, LogOut, User, Lock, Loader2,
  Repeat, Upload, Calendar, Check, ExternalLink, PhoneCall
} from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function DashboardClient({ 
  initialLeads, 
  initialCalls, 
  userSettings: serverSettings 
}: { 
  initialLeads: any[]; 
  initialCalls: any[]; 
  userSettings: any;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'rebook' | 'reviews' | 'leads'>('rebook');
  const [aiOutput, setAiOutput] = useState<{ [key: string]: any }>({});
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>('Contractor');
  const [settings, setSettings] = useState<any>(serverSettings);
  const [isInitializing, setIsInitializing] = useState(!serverSettings);

  // Review & Rebooking Bot State (Tier 1 Core Engine)
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [jobType, setJobType] = useState('');
  const [rebookMonths, setRebookMonths] = useState<number>(serverSettings?.rebook_interval_months || 6);
  const [googleReviewUrl, setGoogleReviewUrl] = useState<string>(serverSettings?.google_review_url || '');
  const [pastClients, setPastClients] = useState<any[]>([]);
  const [sendReviewOnCsv, setSendReviewOnCsv] = useState<boolean>(true);

  // Review Reply Assistant State
  const [reviewInput, setReviewInput] = useState({ name: '', rating: '5', text: '' });
  const [reviewDraft, setReviewDraft] = useState('');

  // Load user, company settings, and past_clients queue
  useEffect(() => {
    async function loadUserData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        let activePhone = serverSettings?.phone_number || '+13019006449';

        if (user?.email) {
          setUserEmail(user.email);
          const { data: userRecord } = await supabase
            .from('company_settings')
            .select('*')
            .eq('user_id', user.id)
            .single();
          
          if (userRecord) {
            setSettings(userRecord);
            setGoogleReviewUrl(userRecord.google_review_url || '');
            setRebookMonths(userRecord.rebook_interval_months || 6);
            activePhone = userRecord.phone_number || activePhone;
          }
        }

        // Load past_clients queue for this business
        const { data: clientsData } = await supabase
          .from('past_clients')
          .select('*')
          .eq('company_phone', activePhone)
          .order('created_at', { ascending: false })
          .limit(50);

        if (clientsData) {
          setPastClients(clientsData);
        }
      } catch (err: any) {
        console.error("Failed to load user settings:", err.message);
      } finally {
        setIsInitializing(false);
      }
    }

    loadUserData();
  }, [serverSettings]);

  // Subscription and Tier Permission Hierarchy
  const status = settings?.subscription_status || 'inactive';
  const tier = settings?.subscription_tier || 'free';
  const isActive = status === 'active' || status === 'trialing';

  // Starter ($97) unlocks Review Promoter + 6-12 Month Rebooking + Review Reply AI
  const isStarterAllowed = isActive && ['starter', 'pro', 'elite'].includes(tier);
  // Pro ($297) & Elite ($497) unlock the 24/7 AI Voice Receptionist & Live Leads Pipeline
  const isProAllowed = isActive && ['pro', 'elite'].includes(tier);

  const clientBrand = settings?.company_name || "Your Company";
  const businessPhone = settings?.phone_number || "+13019006449";
  const aiAssistantName = settings?.ai_name || "Ruth"; 
  const baseDiagnosticFee = settings?.base_dispatch_fee || 89;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  // Save Google Review Link & Default Rebook Months to Supabase
  const handleSaveReviewSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAction('save-review-settings');
    setErrorMessage(null);
    try {
      const { error } = await supabase
        .from('company_settings')
        .update({
          google_review_url: googleReviewUrl.trim() || null,
          rebook_interval_months: Number(rebookMonths)
        })
        .eq('phone_number', businessPhone);

      if (error) throw error;
      setSuccessBanner('Google Review link & default rebooking timer saved!');
      setTimeout(() => setSuccessBanner(null), 4000);
    } catch (err: any) {
      setErrorMessage('Could not save review settings: ' + err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  // Single Post-Job Quick Entry: Sends 30-sec Google Review SMS + Schedules 6-12 Month Rebook
  const handleQuickAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStarterAllowed) {
      setErrorMessage("Please activate your Starter ($97/mo) or Pro trial to dispatch live Review & Rebooking texts.");
      return;
    }
    if (!customerPhone.trim()) return;

    setLoadingAction('quick-add');
    setErrorMessage(null);
    try {
      const res = await fetch('/api/reviews/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim() || 'Valued Customer',
          customerPhone: customerPhone.trim(),
          jobType: jobType.trim() || 'Home Service Visit',
          businessPhone,
          rebookMonths: Number(rebookMonths),
          sendReviewNow: true
        })
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to send review text');

      setSuccessBanner(`Google Review SMS sent to ${customerPhone} & rebook reminder scheduled for ${rebookMonths} months out!`);
      setTimeout(() => setSuccessBanner(null), 5000);

      // Refresh client list
      const { data: updatedClients } = await supabase
        .from('past_clients')
        .select('*')
        .eq('company_phone', businessPhone)
        .order('created_at', { ascending: false })
        .limit(50);

      if (updatedClients) setPastClients(updatedClients);

      setCustomerName('');
      setCustomerPhone('');
      setJobType('');
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  // 1-Click CSV Upload for Past Client Lists (Jobber, QuickBooks, Square, Excel)
  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isStarterAllowed) {
      setErrorMessage("CSV Client Import requires an active Starter, Pro, or Elite subscription.");
      return;
    }

    setLoadingAction('csv-upload');
    setErrorMessage(null);

    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const parsedCustomers: Array<{ customerName: string; customerPhone: string; jobType: string }> = [];

      for (let i = 0; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.replace(/^["']|["']$/g, '').trim());
        // Skip header row if it contains words like "phone" or "name"
        if (i === 0 && cols.some(c => /phone|name|mobile|customer/i.test(c))) continue;

        const nameCol = cols[0] || 'Valued Customer';
        const phoneCol = cols[1] || cols[0];
        const serviceCol = cols[2] || 'Home Service';

        if (phoneCol && /\d{7,}/.test(phoneCol.replace(/\D/g, ''))) {
          parsedCustomers.push({
            customerName: nameCol,
            customerPhone: phoneCol,
            jobType: serviceCol
          });
        }
      }

      if (parsedCustomers.length === 0) {
        throw new Error('No valid phone numbers found. Format CSV columns as: Name, Phone, Service');
      }

      const res = await fetch('/api/reviews/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customers: parsedCustomers,
          businessPhone,
          rebookMonths: Number(rebookMonths),
          sendReviewNow: sendReviewOnCsv
        })
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Bulk import failed.');

      setSuccessBanner(`Imported ${data.processed} clients! ${sendReviewOnCsv ? 'Review texts dispatched & ' : ''}${rebookMonths}-month rebook timers set.`);
      setTimeout(() => setSuccessBanner(null), 5000);

      const { data: updatedClients } = await supabase
        .from('past_clients')
        .select('*')
        .eq('company_phone', businessPhone)
        .order('created_at', { ascending: false })
        .limit(50);

      if (updatedClients) setPastClients(updatedClients);
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoadingAction(null);
      e.target.value = '';
    }
  };

  // Trigger Due Rebooking Texts
  const handleRunRebookCheck = async () => {
    if (!isStarterAllowed) {
      setErrorMessage("Requires an active subscription plan.");
      return;
    }
    setLoadingAction('run-cron');
    try {
      const res = await fetch('/api/cron/rebook', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setSuccessBanner(`Rebook check complete: ${data.sent || 0} past clients were due and texted your booking link.`);
        setTimeout(() => setSuccessBanner(null), 4000);
      } else {
        setErrorMessage(data.error || 'Error running rebook check.');
      }
    } catch (err: any) {
      setErrorMessage(err.message);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDraftReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStarterAllowed) {
      setErrorMessage("The Review Reply Assistant requires an active Starter, Pro, or Elite subscription.");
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

  const handleGenerateSMS = async (lead: any) => {
    if (!isProAllowed) {
      setErrorMessage("Smart Triage SMS requires the 24/7 AI Voice Receptionist (Pro) or Command Center (Elite) plan.");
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
            callerName: lead.caller_name || lead.customer_name,
            issue: lead.issue_description || lead.content_summary || lead.issue,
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
    if (!isProAllowed) {
      setErrorMessage("AI Quoting Engine requires the Pro or Elite plan.");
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
            description: lead.issue_description || lead.content_summary || lead.issue, 
            trade: settings?.trade_specialty || 'General', 
            urgency: lead.urgency || lead.triage_priority,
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

  const totalReviewsSent = pastClients.filter(c => c.review_sent).length;
  const scheduledRebooks = pastClients.filter(c => c.followup_status === 'scheduled').length;
  const totalCalls = initialCalls?.length || 0;
  const emergencies = initialCalls?.filter((c: any) => c.triage_priority === 'Emergency' || c.triage_priority === 'High' || c.is_emergency).length || 0;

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
              <h4 className="font-bold text-sm">Action Required</h4>
              <p className="text-xs text-rose-100 mt-1">{errorMessage}</p>
            </div>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-rose-600 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successBanner && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md bg-emerald-600 text-white p-4 rounded-2xl shadow-2xl flex items-start justify-between gap-4 border border-emerald-400">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-200" />
            <div>
              <h4 className="font-bold text-sm">Success</h4>
              <p className="text-xs text-emerald-100 mt-1">{successBanner}</p>
            </div>
          </div>
          <button onClick={() => setSuccessBanner(null)} className="p-1 hover:bg-emerald-700 rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Top Navigation Header */}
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
            <button 
              onClick={() => setActiveTab('rebook')} 
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'rebook' 
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' 
                  : 'bg-[#0F172A] border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Star className="w-4 h-4 text-amber-400" /> Review & Rebook Bot
            </button>

            <button 
              onClick={() => setActiveTab('reviews')} 
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'reviews' 
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' 
                  : 'bg-[#0F172A] border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 text-cyan-400" /> Review Reply AI
            </button>

            <button 
              onClick={() => setActiveTab('leads')} 
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'leads' 
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' 
                  : 'bg-[#0F172A] border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
              <PhoneCall className="w-4 h-4 text-emerald-400" /> 24/7 Voice & Leads Pipeline
            </button>
            
            <a href="/pricing" className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold transition-all mx-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isProAllowed ? 'Manage Plan' : 'Unlock 24/7 Voice AI'}</span>
            </a>

            <Link 
              href="/onboarding" 
              className="p-2 bg-slate-900/80 border border-slate-800 rounded-xl hover:bg-slate-800 hover:border-slate-700 transition-all group shadow-sm flex items-center justify-center"
              title="Line & Calendar Settings"
            >
              <Settings className="w-5 h-5 text-slate-400 group-hover:text-cyan-400 transition-colors" />
            </Link>

            <button 
              onClick={handleLogout}
              className="p-2 bg-slate-900/80 border border-slate-800 rounded-xl hover:bg-rose-500/20 hover:border-rose-500/30 transition-all group shadow-sm flex items-center justify-center"
              title="Log Out"
            >
              <LogOut className="w-5 h-5 text-slate-400 group-hover:text-rose-400 transition-colors" />
            </button>
          </div>
        </header>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between text-amber-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Review Prompts Sent</span>
              <Star className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-3xl font-black text-white mt-3">{totalReviewsSent}</div>
          </div>

          <div className="bg-[#0F172A]/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-xs font-semibold uppercase tracking-wider">6–12 Mo Rebooks Queued</span>
              <Repeat className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-3xl font-black text-white mt-3">{scheduledRebooks}</div>
          </div>

          <div 
            onClick={() => setActiveTab('leads')}
            className="bg-[#0F172A]/70 border border-slate-800 hover:border-cyan-500/40 cursor-pointer rounded-2xl p-5 flex flex-col justify-between shadow-lg transition-all"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                24/7 Voice Calls {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
              </span>
              <Phone className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-3xl font-black text-white mt-3">
              {isProAllowed ? totalCalls : 'PRO'}
            </div>
          </div>

          <div 
            onClick={() => setActiveTab('leads')}
            className="bg-[#0F172A]/70 border border-slate-800 hover:border-rose-500/40 cursor-pointer rounded-2xl p-5 flex flex-col justify-between shadow-lg transition-all"
          >
            <div className="flex items-center justify-between text-rose-400">
              <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
                Emergencies Triaged {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
              </span>
              <AlertCircle className="w-5 h-5 text-rose-400" />
            </div>
            <div className="text-3xl font-black text-rose-400 mt-3">
              {isProAllowed ? emergencies : 'PRO'}
            </div>
          </div>
        </div>

        {/* TAB 1: REVIEW & REBOOK BOT (TIER 1 CORE WORKSPACE) */}
        {activeTab === 'rebook' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* 10-Second Post-Job Quick Add */}
              <div className="lg:col-span-2 bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Post-Job Automation</span>
                    <h2 className="text-xl font-black text-white mt-1">Send 30-Second Google Review SMS & Schedule Rebook</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Enter the client's phone number as soon as a job finishes. Our AI texts them a warm thank-you with your Google Review link and schedules an automatic repeat-service check-in.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleQuickAddCustomer} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Customer Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mike Peterson"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Customer Mobile Phone</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +13015550199"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Job Completed</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tankless Water Heater Flush"
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Auto-Rebook Follow-Up Timer</label>
                      <select
                        value={rebookMonths}
                        onChange={(e) => setRebookMonths(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
                      >
                        <option value={3}>Every 3 Months (Quarterly Filter/Drain Check)</option>
                        <option value={6}>Every 6 Months (Seasonal Tune-Up)</option>
                        <option value={9}>Every 9 Months (Pre-Season Inspection)</option>
                        <option value={12}>Every 12 Months (Annual Service & Flush)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loadingAction === 'quick-add'}
                    className="w-full py-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black rounded-xl text-sm shadow-lg shadow-cyan-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loadingAction === 'quick-add' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Sending Review Text & Scheduling Rebook...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" /> Text Google Review Link Now + Schedule {rebookMonths}-Month Rebook
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Right Column: CSV Bulk Upload + Google Review Link Setup */}
              <div className="space-y-6">
                
                {/* 1-Click CSV Import Card */}
                <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-widest">
                    <Upload className="w-4 h-4" /> Have an Existing Client List?
                  </div>
                  <h3 className="text-base font-bold text-white">1-Click Past Client CSV Upload</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Export your past customers from Jobber, QuickBooks, Square, or Excel (<code className="text-cyan-300">Name, Phone, Service</code>) to send review requests and queue {rebookMonths}-month repeat job texts automatically.
                  </p>

                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendReviewOnCsv}
                      onChange={(e) => setSendReviewOnCsv(e.target.checked)}
                      className="rounded border-slate-700 bg-slate-900 text-cyan-500"
                    />
                    Send Google Review SMS immediately on import
                  </label>

                  <label className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition-all">
                    <Upload className="w-4 h-4 text-cyan-400" />
                    {loadingAction === 'csv-upload' ? 'Importing Clients...' : 'Upload CSV Client List'}
                    <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" disabled={loadingAction === 'csv-upload'} />
                  </label>
                </div>

                {/* Google Review URL Configuration */}
                <form onSubmit={handleSaveReviewSettings} className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest">
                    <Star className="w-4 h-4" /> Review Destination
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-2">Your Google Business Review Link</label>
                    <input
                      type="url"
                      placeholder="https://g.page/r/your-shop/review"
                      value={googleReviewUrl}
                      onChange={(e) => setGoogleReviewUrl(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loadingAction === 'save-review-settings'}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    {loadingAction === 'save-review-settings' ? 'Saving...' : 'Save Review Link'}
                  </button>
                </form>

              </div>
            </div>

            {/* Active Past Clients & Rebooking Queue Table */}
            <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Repeat className="w-5 h-5 text-emerald-400" /> Automated Past Client Rebooking Queue
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Pathu.Ai automatically texts these past customers when their follow-up date arrives to book repeat tune-ups and service calls.
                  </p>
                </div>
                <button
                  onClick={handleRunRebookCheck}
                  disabled={loadingAction === 'run-cron'}
                  className="px-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {loadingAction === 'run-cron' ? 'Checking Due Clients...' : 'Trigger Due Rebook Texts Now'}
                </button>
              </div>

              {pastClients.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/40">
                  <Repeat className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-slate-400">No past clients queued yet.</p>
                  <p className="text-xs text-slate-500 mt-1">Add your first completed job above or upload a CSV list to start generating 5-star reviews and repeat bookings.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Last Service</th>
                        <th className="py-3 px-4">Google Review SMS</th>
                        <th className="py-3 px-4">Next Auto-Rebook Text</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-sm">
                      {pastClients.map((client) => (
                        <tr key={client.id} className="hover:bg-slate-900/40">
                          <td className="py-3.5 px-4 font-semibold text-white">{client.customer_name}</td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-400">{client.customer_phone}</td>
                          <td className="py-3.5 px-4 text-slate-300">{client.service_performed}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/20">
                              ★ Sent
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-emerald-400 font-mono">
                            {new Date(client.next_followup_date).toLocaleDateString()} ({client.rebook_interval_months} mo cycle)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: REVIEW REPLY AI (UNLOCKED FOR STARTER, PRO & ELITE) */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" /> AI Google Review Responder
                </h2>
                <p className="text-sm text-slate-400 mt-2">
                  Boost your local Google Map Pack SEO by replying to every new customer review with local keywords.
                </p>
              </div>

              <form onSubmit={handleDraftReview} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Customer Name</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="John Doe" 
                      value={reviewInput.name} 
                      onChange={(e) => setReviewInput({ ...reviewInput, name: e.target.value })} 
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Star Rating</label>
                    <select 
                      value={reviewInput.rating} 
                      onChange={(e) => setReviewInput({ ...reviewInput, rating: e.target.value })} 
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none"
                    >
                      <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                      <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                      <option value="3">⭐⭐⭐ (3 Stars)</option>
                      <option value="2">⭐⭐ (2 Stars)</option>
                      <option value="1">⭐ (1 Star - De-escalate)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Customer's Review Text</label>
                  <textarea 
                    rows={4} 
                    required 
                    placeholder="Paste the customer's Google review here..." 
                    value={reviewInput.text} 
                    onChange={(e) => setReviewInput({ ...reviewInput, text: e.target.value })} 
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none resize-none" 
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={loadingAction === 'review-draft'} 
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-cyan-900/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {loadingAction === 'review-draft' ? 'Generating SEO Reply...' : 'Draft AI Review Response'}
                </button>
              </form>
            </div>

            <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl flex flex-col">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Send className="w-4 h-4" /> Generated Response
              </h3>
              {reviewDraft ? (
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex-1 relative group">
                  <button 
                    onClick={() => navigator.clipboard.writeText(reviewDraft)} 
                    className="absolute top-4 right-4 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg"
                  >
                    Copy Reply
                  </button>
                  <p className="text-slate-200 text-sm whitespace-pre-wrap leading-relaxed">{reviewDraft}</p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/50">
                  <Star className="w-10 h-10 text-slate-700 mb-4" />
                  <p className="text-slate-500 text-sm font-medium">Paste a review on the left to generate a local-SEO optimized owner response.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: 24/7 VOICE & LEADS PIPELINE (LOCKED FOR TIER 1 STARTER USERS -> TROJAN HORSE UPSELL) */}
        {activeTab === 'leads' && (
          isProAllowed ? (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                24/7 AI Voice Receptionist — Live Lead Pipeline
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {initialLeads.map((lead: any) => (
                  <div key={lead.id} className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 transition-all shadow-xl">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-lg text-white">{lead.customer_name || lead.caller_name || 'Inbound Caller'}</span>
                          <span className="text-xs text-slate-400 font-mono bg-slate-800/50 px-2 py-1 rounded-md">
                            {lead.customer_phone || lead.caller_phone}
                          </span>
                          {(lead.triage_priority === 'Emergency' || lead.urgency === 'emergency') && (
                            <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">
                              Emergency
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300 text-sm mt-2 flex items-start gap-2">
                          <PhoneMissed className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" /> 
                          <span className="italic">"{lead.content_summary || lead.issue_description || lead.issue}"</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                        <button 
                          onClick={() => handleGenerateSMS(lead)} 
                          disabled={loadingAction === `sms-${lead.id}`} 
                          className="flex items-center gap-1.5 px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-bold transition-all"
                        >
                          <Sparkles className="w-4 h-4" />
                          {loadingAction === `sms-${lead.id}` ? 'Analyzing...' : 'Smart Triage SMS'}
                        </button>
                        <button 
                          onClick={() => handleGenerateQuote(lead)} 
                          disabled={loadingAction === `quote-${lead.id}`} 
                          className="flex items-center gap-1.5 px-4 py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-xl text-xs font-bold transition-all"
                        >
                          <FileText className="w-4 h-4" />
                          {loadingAction === `quote-${lead.id}` ? 'Calculating...' : 'Create AI Quote'}
                        </button>
                      </div>
                    </div>

                    {aiOutput[`quote-${lead.id}`] && (
                      <div className="mt-6 pt-6 border-t border-slate-800 space-y-4">
                        <div className="flex justify-between items-center text-xs font-bold text-cyan-400 uppercase tracking-widest">
                          <span className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" /> {String(aiOutput[`quote-${lead.id}`]?.title || 'Estimate')}
                          </span>
                          <span className="text-white text-base">${String(aiOutput[`quote-${lead.id}`]?.total || '0')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* TROJAN HORSE UPGRADE LOCK SCREEN FOR TIER 1 USERS */
            <div className="bg-gradient-to-b from-[#0F172A] to-slate-950 border-2 border-cyan-500/40 rounded-3xl p-10 md:p-14 text-center max-w-2xl mx-auto shadow-[0_0_50px_rgba(34,211,238,0.12)] space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
                <Lock className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[11px] font-black uppercase tracking-widest">
                  Pro Tier Feature • 24/7 Voice AI Front Desk
                </span>
                <h3 className="text-2xl md:text-3xl font-black text-white pt-2">
                  Unlock Your 24/7 AI Voice Receptionist
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed max-w-lg mx-auto">
                  Your Review & Rebook Bot is active! Ready to stop losing $1,500+ after-hours jobs to voicemail? Upgrade to Pro to unlock <strong>Ruth</strong>—our ultra-realistic AI voice receptionist that answers missed calls 24/7, triages emergencies, and texts callers your Cal.com booking link automatically.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 max-w-md mx-auto">
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                  Test The Live Voice AI Right Now
                </p>
                <a
                  href="tel:+13019006449"
                  className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-xl border border-slate-700 flex items-center justify-center gap-2 text-sm transition-all"
                >
                  <PhoneCall className="w-4 h-4 text-cyan-400 animate-pulse" /> Call Demo Line: (301) 900-6449
                </a>
              </div>

              <div className="pt-2">
                <a 
                  href="/pricing" 
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-8 py-4 rounded-2xl text-sm transition-all shadow-lg shadow-amber-400/20"
                >
                  <Sparkles className="w-4 h-4" /> Upgrade to 24/7 AI Voice Receptionist ($297/mo)
                </a>
              </div>
            </div>
          )
        )}

      </div>
    </div>
  );
}