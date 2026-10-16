'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { 
  Phone, AlertCircle, CheckCircle, PhoneMissed, 
  FileText, Star, Send, Sparkles, DollarSign,
  AlertTriangle, X, Settings, LogOut, User, Lock,
  Repeat, Upload, Check, PhoneCall, Copy, MessageSquare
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
      <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA] flex items-center justify-center font-sans">
        <div className="flex items-center gap-3.5 bg-[#121214] border border-[#2A2A2F] px-6 py-4 rounded-2xl shadow-2xl">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm animate-spin">
            P
          </div>
          <span className="text-sm font-semibold text-[#FAFAFA] tracking-wide">Loading contractor command center...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA] font-sans relative pb-24 overflow-x-hidden">
      {/* Subtle Top Cyber Atmosphere */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[300px] bg-gradient-to-b from-blue-600/10 via-cyan-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Error Toast */}
      {errorMessage && (
        <div role="alert" className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md bg-[#121214] text-white p-4 rounded-2xl shadow-2xl flex items-start justify-between gap-4 border border-rose-500/50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
            <div>
              <h4 className="font-bold text-sm text-white">Action Required</h4>
              <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">{errorMessage}</p>
            </div>
          </div>
          <button onClick={() => setErrorMessage(null)} className="p-1.5 hover:bg-[#1A1A1D] rounded-lg text-[#A1A1AA] hover:text-white transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Success Toast */}
      {successBanner && (
        <div role="status" className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md bg-[#121214] text-white p-4 rounded-2xl shadow-2xl flex items-start justify-between gap-4 border border-emerald-500/50">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
            <div>
              <h4 className="font-bold text-sm text-white">Success</h4>
              <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">{successBanner}</p>
            </div>
          </div>
          <button onClick={() => setSuccessBanner(null)} className="p-1.5 hover:bg-[#1A1A1D] rounded-lg text-[#A1A1AA] hover:text-white transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Sticky Command Navigation */}
      <header className="border-b border-[#2A2A2F] bg-[#0A0A0B]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div className="flex items-center gap-3.5">
            <Link href="/" className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <span className="text-xl font-black text-white">P</span>
            </Link>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-white">Pathu<span className="text-[#60A5FA]">.Ai</span></h1>
                <span className="px-2.5 py-0.5 bg-blue-600/15 border border-blue-500/30 text-[#60A5FA] text-[10px] uppercase font-bold rounded-full tracking-wider">
                  {tier} plan
                </span>
              </div>
              <p className="text-[#A1A1AA] text-xs mt-0.5 flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-[#60A5FA]" /> 
                <span className="text-[#FAFAFA] font-medium">{clientBrand}</span>
                <span className="text-[#71717A]">•</span>
                <span className="font-mono text-[11px] text-[#A1A1AA]">{userEmail}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
            <button 
              onClick={() => setActiveTab('rebook')} 
              className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'rebook' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'bg-[#121214] border border-[#2A2A2F] text-[#A1A1AA] hover:text-white hover:border-[#71717A]'
              }`}
            >
              <Star className="w-4 h-4 text-amber-400" /> Review & Rebook Bot
            </button>

            <button 
              onClick={() => setActiveTab('reviews')} 
              className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'reviews' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'bg-[#121214] border border-[#2A2A2F] text-[#A1A1AA] hover:text-white hover:border-[#71717A]'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#60A5FA]" /> Review Reply AI
            </button>

            <button 
              onClick={() => setActiveTab('leads')} 
              className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'leads' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'bg-[#121214] border border-[#2A2A2F] text-[#A1A1AA] hover:text-white hover:border-[#71717A]'
              }`}
            >
              {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
              <PhoneCall className="w-4 h-4 text-emerald-400" /> 24/7 Voice & Leads
            </button>
            
            <Link 
              href="/pricing" 
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-bold transition-all ml-auto xl:ml-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isProAllowed ? 'Manage Plan' : 'Unlock 24/7 Voice AI'}</span>
            </Link>

            <Link 
              href="/onboarding" 
              className="p-2.5 bg-[#121214] border border-[#2A2A2F] rounded-lg hover:bg-[#1A1A1D] hover:border-[#71717A] transition-all group flex items-center justify-center"
              title="Business Settings"
              aria-label="Business Settings"
            >
              <Settings className="w-4 h-4 text-[#A1A1AA] group-hover:text-white transition-colors" />
            </Link>

            <button 
              onClick={handleLogout}
              className="p-2.5 bg-[#121214] border border-[#2A2A2F] rounded-lg hover:bg-rose-500/15 hover:border-rose-500/30 transition-all group flex items-center justify-center cursor-pointer"
              title="Log Out"
              aria-label="Log Out"
            >
              <LogOut className="w-4 h-4 text-[#A1A1AA] group-hover:text-rose-400 transition-colors" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-8 relative z-10">
        
        {/* KPI Row (Tabular Numerals) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">Review Prompts Sent</span>
              <Star className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-3xl font-extrabold text-white mt-3 tabular-nums">{totalReviewsSent}</div>
          </div>

          <div className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">6–12 Mo Rebooks Queued</span>
              <Repeat className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-white mt-3 tabular-nums">{scheduledRebooks}</div>
          </div>

          <div 
            onClick={() => setActiveTab('leads')}
            className="bg-[#121214] border border-[#2A2A2F] hover:border-blue-500/50 cursor-pointer rounded-2xl p-6 flex flex-col justify-between transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA] flex items-center gap-1.5">
                24/7 Voice Calls {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
              </span>
              <Phone className="w-4 h-4 text-[#60A5FA]" />
            </div>
            <div className="text-3xl font-extrabold text-white mt-3 tabular-nums">
              {isProAllowed ? totalCalls : 'PRO'}
            </div>
          </div>

          <div 
            onClick={() => setActiveTab('leads')}
            className="bg-[#121214] border border-[#2A2A2F] hover:border-rose-500/50 cursor-pointer rounded-2xl p-6 flex flex-col justify-between transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA] flex items-center gap-1.5">
                Emergencies Triaged {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
              </span>
              <AlertCircle className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-3xl font-extrabold text-rose-400 mt-3 tabular-nums">
              {isProAllowed ? emergencies : 'PRO'}
            </div>
          </div>
        </div>

        {/* TAB 1: REVIEW & REBOOK BOT */}
        {activeTab === 'rebook' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* 10-Second Post-Job Quick Add */}
              <div className="lg:col-span-2 bg-[#121214] border border-[#2A2A2F] rounded-2xl p-8">
                <div className="mb-6">
                  <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-wider">Post-Job Automation</span>
                  <h2 className="text-xl font-bold text-white mt-1">Send 30-Second Google Review SMS & Schedule Rebook</h2>
                  <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
                    Enter the client's phone number as soon as a job finishes. Pathu.Ai texts them a thank-you with your Google Review link and schedules an automatic repeat-service check-in.
                  </p>
                </div>

                <form onSubmit={handleQuickAddCustomer} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Customer Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mike Peterson"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-blue-600 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Customer Mobile Phone</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +13015550199"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-blue-600 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Job Completed</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tankless Water Heater Flush"
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-blue-600 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Auto-Rebook Follow-Up Timer</label>
                      <select
                        value={rebookMonths}
                        onChange={(e) => setRebookMonths(Number(e.target.value))}
                        className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 text-sm text-white focus:border-blue-600 focus:outline-none transition-colors"
                      >
                        <option value={3}>Every 3 Months (Quarterly Check)</option>
                        <option value={6}>Every 6 Months (Seasonal Tune-Up)</option>
                        <option value={9}>Every 9 Months (Pre-Season Inspection)</option>
                        <option value={12}>Every 12 Months (Annual Service & Flush)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loadingAction === 'quick-add'}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loadingAction === 'quick-add' ? (
                      <>
                        <div className="w-4 h-4 rounded bg-white flex items-center justify-center text-[10px] font-black text-blue-600 animate-spin">P</div>
                        Sending Review Text & Scheduling Rebook...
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
                <div className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-[#60A5FA] text-xs font-bold uppercase tracking-wider">
                    <Upload className="w-4 h-4" /> Bulk Client Import
                  </div>
                  <h3 className="text-base font-bold text-white">1-Click Past Client CSV Upload</h3>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">
                    Export past customers from Jobber, QuickBooks, Square, or Excel (<code className="text-[#60A5FA] font-mono">Name, Phone, Service</code>) to send review requests and queue {rebookMonths}-month repeat job texts.
                  </p>

                  <label className="flex items-center gap-2.5 text-xs text-[#FAFAFA] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendReviewOnCsv}
                      onChange={(e) => setSendReviewOnCsv(e.target.checked)}
                      className="rounded border-[#71717A] bg-[#1A1A1D] text-blue-600 w-4 h-4"
                    />
                    Send Google Review SMS immediately on import
                  </label>

                  <label className="w-full py-3 px-4 bg-[#1A1A1D] hover:bg-[#2A2A2F] border border-[#71717A] rounded-lg text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition-all">
                    {loadingAction === 'csv-upload' ? (
                      <>
                        <div className="w-3.5 h-3.5 rounded bg-blue-600 flex items-center justify-center text-[8px] font-black text-white animate-spin">P</div>
                        Importing Clients...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-[#60A5FA]" /> Upload CSV Client List
                      </>
                    )}
                    <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" disabled={loadingAction === 'csv-upload'} />
                  </label>
                </div>

                {/* Google Review URL Configuration */}
                <form onSubmit={handleSaveReviewSettings} className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                    <Star className="w-4 h-4" /> Review Destination
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#FAFAFA] mb-2">Your Google Business Review Link</label>
                    <input
                      type="url"
                      placeholder="https://g.page/r/your-shop/review"
                      value={googleReviewUrl}
                      onChange={(e) => setGoogleReviewUrl(e.target.value)}
                      className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-[#A1A1AA] focus:border-blue-600 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loadingAction === 'save-review-settings'}
                    className="w-full py-2.5 bg-[#1A1A1D] hover:bg-[#2A2A2F] text-[#60A5FA] border border-[#2A2A2F] rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {loadingAction === 'save-review-settings' ? (
                      <>
                        <div className="w-3.5 h-3.5 rounded bg-blue-600 flex items-center justify-center text-[8px] font-black text-white animate-spin">P</div>
                        Saving...
                      </>
                    ) : (
                      'Save Review Link'
                    )}
                  </button>
                </form>

              </div>
            </div>

            {/* Active Past Clients & Rebooking Queue Table */}
            <div className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Repeat className="w-5 h-5 text-emerald-400" /> Automated Past Client Rebooking Queue
                  </h3>
                  <p className="text-xs text-[#A1A1AA] mt-1">
                    Pathu.Ai automatically texts these past customers when their follow-up date arrives to book repeat tune-ups and service calls.
                  </p>
                </div>
                <button
                  onClick={handleRunRebookCheck}
                  disabled={loadingAction === 'run-cron'}
                  className="px-4 py-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-bold transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                >
                  {loadingAction === 'run-cron' ? (
                    <>
                      <div className="w-3.5 h-3.5 rounded bg-emerald-500 flex items-center justify-center text-[8px] font-black text-slate-950 animate-spin">P</div>
                      Checking Due Clients...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Trigger Due Rebook Texts Now
                    </>
                  )}
                </button>
              </div>

              {pastClients.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-[#2A2A2F] rounded-xl bg-[#0A0A0B]">
                  <Repeat className="w-8 h-8 text-[#71717A] mx-auto mb-3" />
                  <p className="text-sm font-semibold text-[#FAFAFA]">No past clients queued yet.</p>
                  <p className="text-xs text-[#A1A1AA] mt-1">Add your first completed job above or upload a CSV list to start generating 5-star reviews and repeat bookings.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#2A2A2F] text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA]">
                        <th scope="col" className="py-3.5 px-4">Customer</th>
                        <th scope="col" className="py-3.5 px-4">Phone</th>
                        <th scope="col" className="py-3.5 px-4">Last Service</th>
                        <th scope="col" className="py-3.5 px-4">Google Review SMS</th>
                        <th scope="col" className="py-3.5 px-4">Next Auto-Rebook Text</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A2A2F] text-sm tabular-nums">
                      {pastClients.map((client) => (
                        <tr key={client.id} className="hover:bg-[#1A1A1D]/60 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-white">{client.customer_name}</td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#A1A1AA]">{client.customer_phone}</td>
                          <td className="py-3.5 px-4 text-[#FAFAFA]">{client.service_performed}</td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                              <Check className="w-3 h-3" /> Sent
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#60A5FA] font-mono">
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

        {/* TAB 2: REVIEW REPLY AI */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-8 space-y-6">
              <div>
                <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-wider">Local SEO Engine</span>
                <h2 className="text-xl font-bold text-white mt-1 flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" /> AI Google Review Responder
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
                  Boost your local Google Map Pack rankings by replying to every customer review with natural local service keywords.
                </p>
              </div>

              <form onSubmit={handleDraftReview} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Customer Name</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="e.g. John Doe" 
                      value={reviewInput.name} 
                      onChange={(e) => setReviewInput({ ...reviewInput, name: e.target.value })} 
                      className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-blue-600 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Star Rating</label>
                    <select 
                      value={reviewInput.rating} 
                      onChange={(e) => setReviewInput({ ...reviewInput, rating: e.target.value })} 
                      className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 text-sm text-white focus:border-blue-600 outline-none"
                    >
                      <option value="5">5 Stars (⭐⭐⭐⭐⭐)</option>
                      <option value="4">4 Stars (⭐⭐⭐⭐)</option>
                      <option value="3">3 Stars (⭐⭐⭐)</option>
                      <option value="2">2 Stars (⭐⭐)</option>
                      <option value="1">1 Star — De-escalate (⭐)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#FAFAFA] uppercase tracking-wider mb-2">Customer's Review Text</label>
                  <textarea 
                    rows={4} 
                    required 
                    placeholder="Paste the customer's Google review here..." 
                    value={reviewInput.text} 
                    onChange={(e) => setReviewInput({ ...reviewInput, text: e.target.value })} 
                    className="w-full bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-3 text-sm text-white placeholder-[#A1A1AA] focus:border-blue-600 outline-none resize-none" 
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={loadingAction === 'review-draft'} 
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loadingAction === 'review-draft' ? (
                    <>
                      <div className="w-4 h-4 rounded bg-white flex items-center justify-center text-[10px] font-black text-blue-600 animate-spin">P</div>
                      Generating SEO Reply...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Draft AI Review Response
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-8 flex flex-col">
              <h3 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider mb-4 flex items-center gap-2">
                <Send className="w-4 h-4 text-[#60A5FA]" /> Generated Owner Response
              </h3>
              {reviewDraft ? (
                <div className="bg-[#0A0A0B] border border-[#2A2A2F] p-6 rounded-xl flex-1 flex flex-col justify-between gap-4">
                  <p className="text-[#FAFAFA] text-sm whitespace-pre-wrap leading-relaxed">{reviewDraft}</p>
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2A2A2F]">
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(reviewDraft);
                        setSuccessBanner('Review reply copied to clipboard!');
                        setTimeout(() => setSuccessBanner(null), 3000);
                      }} 
                      className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Reply
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-[#2A2A2F] rounded-xl bg-[#0A0A0B]">
                  <Star className="w-8 h-8 text-[#71717A] mb-3" />
                  <p className="text-[#A1A1AA] text-sm font-medium">Paste a review on the left to generate a local-SEO optimized owner response.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: 24/7 VOICE & LEADS PIPELINE */}
        {activeTab === 'leads' && (
          isProAllowed ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-wider">Live Dispatch Feed</span>
                  <h2 className="text-xl font-bold text-white mt-0.5">24/7 AI Voice Receptionist — Lead Pipeline</h2>
                </div>
                <span className="text-xs font-mono text-[#A1A1AA]">Line: {businessPhone}</span>
              </div>

              {initialLeads.length === 0 ? (
                <div className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-12 text-center">
                  <PhoneCall className="w-8 h-8 text-[#60A5FA] mx-auto mb-3" />
                  <p className="text-base font-bold text-white">No inbound calls logged yet</p>
                  <p className="text-xs text-[#A1A1AA] mt-1">Call your active line ({businessPhone}) to test Ruth's live triage and instant SMS dispatch.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {initialLeads.map((lead: any) => {
                    const smsResult = aiOutput[`sms-${lead.id}`];
                    const quoteResult = aiOutput[`quote-${lead.id}`];
                    const isEmergency = lead.triage_priority === 'Emergency' || lead.urgency === 'emergency';

                    return (
                      <div key={lead.id} className="bg-[#121214] border border-[#2A2A2F] rounded-2xl p-6 transition-all">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-bold text-base text-white">{lead.customer_name || lead.caller_name || 'Inbound Caller'}</span>
                              <a 
                                href={`tel:${lead.customer_phone || lead.caller_phone}`}
                                className="text-xs text-[#60A5FA] hover:underline font-mono bg-[#1A1A1D] border border-[#2A2A2F] px-2.5 py-1 rounded-md"
                              >
                                {lead.customer_phone || lead.caller_phone}
                              </a>
                              {isEmergency ? (
                                <span className="inline-flex items-center gap-1 bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                  <AlertTriangle className="w-3 h-3" /> Emergency
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 bg-blue-500/15 text-[#60A5FA] border border-blue-500/30 text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                  {lead.triage_priority || 'Standard'}
                                </span>
                              )}
                            </div>
                            <p className="text-[#FAFAFA] text-sm mt-2 flex items-start gap-2">
                              <PhoneMissed className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" /> 
                              <span>"{lead.content_summary || lead.issue_description || lead.issue}"</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                            <button 
                              onClick={() => handleGenerateSMS(lead)} 
                              disabled={loadingAction === `sms-${lead.id}`} 
                              className="flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1D] hover:bg-[#2A2A2F] text-amber-400 border border-[#2A2A2F] rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                            >
                              {loadingAction === `sms-${lead.id}` ? (
                                <>
                                  <div className="w-3.5 h-3.5 rounded bg-blue-600 flex items-center justify-center text-[8px] font-black text-white animate-spin">P</div>
                                  Analyzing...
                                </>
                              ) : (
                                <>
                                  <MessageSquare className="w-4 h-4" /> Smart Triage SMS
                                </>
                              )}
                            </button>
                            <button 
                              onClick={() => handleGenerateQuote(lead)} 
                              disabled={loadingAction === `quote-${lead.id}`} 
                              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                            >
                              {loadingAction === `quote-${lead.id}` ? (
                                <>
                                  <div className="w-3.5 h-3.5 rounded bg-white flex items-center justify-center text-[8px] font-black text-blue-600 animate-spin">P</div>
                                  Calculating...
                                </>
                              ) : (
                                <>
                                  <FileText className="w-4 h-4" /> Create AI Quote
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Smart Triage SMS Result Output */}
                        {smsResult && (
                          <div className="mt-5 pt-5 border-t border-[#2A2A2F] bg-[#0A0A0B] p-4 rounded-xl space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" /> Smart Triage SMS Draft
                              </span>
                              {typeof smsResult === 'object' && (
                                <div className="flex items-center gap-2 text-[11px] font-mono text-[#A1A1AA]">
                                  <span>Lang: {smsResult.detectedLanguage || 'English'}</span>
                                  <span>•</span>
                                  <span className="text-amber-400">{smsResult.urgencyTag || 'STANDARD'}</span>
                                </div>
                              )}
                            </div>
                            <p className="text-sm text-[#FAFAFA] font-sans">
                              {typeof smsResult === 'object' ? smsResult.smsDraft : String(smsResult)}
                            </p>
                            <div className="flex justify-end">
                              <button
                                onClick={() => {
                                  const textToCopy = typeof smsResult === 'object' ? smsResult.smsDraft : String(smsResult);
                                  navigator.clipboard.writeText(textToCopy);
                                  setSuccessBanner('SMS draft copied to clipboard!');
                                  setTimeout(() => setSuccessBanner(null), 3000);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A1D] hover:bg-[#2A2A2F] border border-[#2A2A2F] rounded-lg text-xs font-bold text-white cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" /> Copy SMS
                              </button>
                            </div>
                          </div>
                        )}

                        {/* AI Quote Result Output */}
                        {quoteResult && (
                          <div className="mt-5 pt-5 border-t border-[#2A2A2F] bg-[#0A0A0B] p-5 rounded-xl space-y-4">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-wider flex items-center gap-1.5">
                                <DollarSign className="w-4 h-4" /> {String(quoteResult?.title || 'Preliminary Estimate')}
                              </span>
                              <span className="text-white font-extrabold text-lg tabular-nums">
                                ${String(quoteResult?.total || '0')}
                              </span>
                            </div>
                            {Array.isArray(quoteResult?.lineItems) && (
                              <div className="divide-y divide-[#2A2A2F] text-xs">
                                {quoteResult.lineItems.map((item: any, idx: number) => (
                                  <div key={idx} className="py-2 flex justify-between text-[#FAFAFA] tabular-nums">
                                    <span>{item.label || item.item}</span>
                                    <span className="font-mono">${item.amount ?? item.cost}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            <p className="text-[11px] text-[#A1A1AA]">{quoteResult?.notes || quoteResult?.disclaimer}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* TROJAN HORSE UPGRADE LOCK SCREEN FOR STARTER USERS */
            <div className="bg-gradient-to-b from-[#121214] to-[#1A2333] border-2 border-blue-500/50 rounded-2xl p-10 md:p-14 text-center max-w-2xl mx-auto shadow-2xl space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center mx-auto text-[#60A5FA]">
                <Lock className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                  Pro Tier Feature • 24/7 Voice AI Front Desk
                </span>
                <h3 className="text-2xl md:text-3xl font-extrabold text-white pt-2">
                  Unlock Your 24/7 AI Voice Receptionist
                </h3>
                <p className="text-[#A1A1AA] text-sm leading-relaxed max-w-lg mx-auto">
                  Your Review & Rebook Bot is active! Ready to stop losing $1,500+ after-hours jobs to voicemail? Upgrade to Pro to unlock <strong className="text-white">Ruth</strong>—our realistic AI voice receptionist that answers missed calls 24/7, triages emergencies, and texts callers your Cal.com booking link automatically.
                </p>
              </div>

              <div className="p-5 rounded-xl bg-[#0A0A0B] border border-[#2A2A2F] max-w-md mx-auto">
                <p className="text-xs font-bold text-[#60A5FA] uppercase tracking-wider mb-2">
                  Test The Live Voice AI Right Now
                </p>
                <a
                  href="tel:+13019006449"
                  className="w-full py-3.5 bg-[#1A1A1D] hover:bg-[#2A2A2F] text-white font-bold rounded-lg border border-[#2A2A2F] flex items-center justify-center gap-2 text-sm transition-all"
                >
                  <PhoneCall className="w-4 h-4 text-[#60A5FA]" /> Call Demo Line: (301) 900-6449
                </a>
              </div>

              <div className="pt-2">
                <Link 
                  href="/pricing" 
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-8 py-4 rounded-xl text-sm transition-all shadow-md"
                >
                  <Sparkles className="w-4 h-4" /> Upgrade to 24/7 AI Voice Receptionist ($297/mo)
                </Link>
              </div>
            </div>
          )
        )}

      </main>
    </div>
  );
}