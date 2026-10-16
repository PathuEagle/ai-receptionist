'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { 
  Phone, AlertCircle, CheckCircle, PhoneMissed, 
  FileText, Star, Send, Sparkles, DollarSign,
  AlertTriangle, X, Settings, LogOut, User, Lock,
  Repeat, Upload, Check, PhoneCall, Copy, MessageSquare, Bot, Calendar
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

  // Floating EchelonX Bot Helper State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([
    { role: 'assistant', text: "Hi! I'm Ruth, your Pathu.Ai Command Assistant. Need help importing a CSV, drafting a review response, or testing your live line?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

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

  const isStarterAllowed = isActive && ['starter', 'pro', 'elite'].includes(tier);
  const isProAllowed = isActive && ['pro', 'elite'].includes(tier);

  const clientBrand = settings?.company_name || "Your Company";
  const businessPhone = settings?.phone_number || "+13019006449";
  const aiAssistantName = settings?.ai_name || "Ruth"; 
  const baseDiagnosticFee = settings?.base_dispatch_fee || 89;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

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

  const sendAssistantChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: msg }]);
    setChatLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'chat', payload: { message: msg } })
      });
      const data = await res.json();
      setChatMessages(prev => [...prev, { role: 'assistant', text: data.result || "I'm here to help manage your line!" }]);
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', text: "Connection error. Please try again." }]);
    } finally {
      setChatLoading(false);
    }
  };

  const totalReviewsSent = pastClients.filter(c => c.review_sent).length;
  const scheduledRebooks = pastClients.filter(c => c.followup_status === 'scheduled').length;
  const totalCalls = initialCalls?.length || 0;
  const emergencies = initialCalls?.filter((c: any) => c.triage_priority === 'Emergency' || c.triage_priority === 'High' || c.is_emergency).length || 0;

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#060B14] text-white flex items-center justify-center font-sans">
        <div className="flex items-center gap-4 bg-[#0E1726] border border-[#1E293B] px-7 py-5 rounded-2xl shadow-[0_0_40px_rgba(0,210,255,0.15)]">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-[#00D2FF] flex items-center justify-center text-white font-black text-base animate-spin shadow-[0_0_15px_rgba(0,210,255,0.5)]">
            P
          </div>
          <span className="text-sm font-bold text-white tracking-wide">Initializing Pathu.Ai Command Center...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060B14] text-slate-100 font-sans relative pb-28 overflow-x-hidden flex flex-col justify-between">
      
      {/* EchelonX Cyber Light Beam & Horizon Grid Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[3px] h-[360px] bg-gradient-to-b from-[#00D2FF] via-[#00D2FF]/40 to-transparent blur-[2px] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[280px] bg-[#00D2FF]/10 blur-[130px] pointer-events-none" />
      <div 
        className="absolute top-[180px] inset-x-0 h-[160px] opacity-25 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(0, 210, 255, 0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 70, 239, 0.15) 1px, transparent 1px)`,
          backgroundSize: '48px 24px',
          transform: 'perspective(400px) rotateX(65deg)',
        }}
      />

      <div>
        {/* Error Toast */}
        {errorMessage && (
          <div role="alert" className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md bg-[#0E1726] text-white p-4 rounded-2xl shadow-2xl flex items-start justify-between gap-4 border border-rose-500/60">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <h4 className="font-bold text-sm text-white">Action Required</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{errorMessage}</p>
              </div>
            </div>
            <button onClick={() => setErrorMessage(null)} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Success Toast */}
        {successBanner && (
          <div role="status" className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md bg-[#0E1726] text-white p-4 rounded-2xl shadow-2xl flex items-start justify-between gap-4 border border-emerald-500/60">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
              <div>
                <h4 className="font-bold text-sm text-white">Success</h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{successBanner}</p>
              </div>
            </div>
            <button onClick={() => setSuccessBanner(null)} className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* EchelonX Style Sticky Top Bar */}
        <header className="border-b border-[#1E293B] bg-[#060B14]/90 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
            <div className="flex items-center gap-3.5">
              <Link href="/" className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-[#00D2FF] flex items-center justify-center shadow-[0_0_20px_rgba(0,210,255,0.35)]">
                <span className="text-xl font-black text-white">P</span>
              </Link>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl font-black tracking-tight text-white">
                    Pathu <span className="text-[#00D2FF]">AI</span>
                  </h1>
                  <span className="px-2.5 py-0.5 bg-[#00D2FF]/15 border border-[#00D2FF]/40 text-[#00D2FF] text-[10px] uppercase font-bold rounded-full tracking-wider">
                    {tier} tier
                  </span>
                </div>
                <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-[#00D2FF]" /> 
                  <span className="text-white font-semibold">{clientBrand}</span>
                  <span className="text-slate-600">•</span>
                  <span className="font-mono text-[11px] text-slate-400">{userEmail}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
              <button 
                onClick={() => setActiveTab('rebook')} 
                className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'rebook' 
                    ? 'bg-[#00D2FF] text-slate-950 shadow-[0_0_20px_rgba(0,210,255,0.35)]' 
                    : 'bg-[#0E1726] border border-[#1E293B] text-slate-300 hover:text-white hover:border-[#00D2FF]/50'
                }`}
              >
                <Star className={`w-4 h-4 ${activeTab === 'rebook' ? 'text-slate-950' : 'text-amber-400'}`} /> Review & Rebook Bot
              </button>

              <button 
                onClick={() => setActiveTab('reviews')} 
                className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'reviews' 
                    ? 'bg-[#00D2FF] text-slate-950 shadow-[0_0_20px_rgba(0,210,255,0.35)]' 
                    : 'bg-[#0E1726] border border-[#1E293B] text-slate-300 hover:text-white hover:border-[#00D2FF]/50'
                }`}
              >
                <Sparkles className={`w-4 h-4 ${activeTab === 'reviews' ? 'text-slate-950' : 'text-[#00D2FF]'}`} /> Review Reply AI
              </button>

              <button 
                onClick={() => setActiveTab('leads')} 
                className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'leads' 
                    ? 'bg-[#00D2FF] text-slate-950 shadow-[0_0_20px_rgba(0,210,255,0.35)]' 
                    : 'bg-[#0E1726] border border-[#1E293B] text-slate-300 hover:text-white hover:border-[#00D2FF]/50'
                }`}
              >
                {!isProAllowed && <Lock className={`w-3.5 h-3.5 ${activeTab === 'leads' ? 'text-slate-950' : 'text-amber-400'}`} />}
                <PhoneCall className={`w-4 h-4 ${activeTab === 'leads' ? 'text-slate-950' : 'text-emerald-400'}`} /> 24/7 Voice & Leads
              </button>
              
              <Link 
                href="/pricing" 
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0E1726] hover:bg-[#162238] text-[#00D2FF] border border-[#00D2FF]/40 text-xs font-bold transition-all ml-auto xl:ml-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#00D2FF]" />
                <span>{isProAllowed ? 'Manage Plan' : 'Unlock 24/7 Voice AI'}</span>
              </Link>

              <Link 
                href="/onboarding" 
                className="p-2.5 bg-[#0E1726] border border-[#1E293B] rounded-lg hover:border-[#00D2FF]/50 transition-all group flex items-center justify-center"
                title="Business Settings"
                aria-label="Business Settings"
              >
                <Settings className="w-4 h-4 text-slate-400 group-hover:text-[#00D2FF] transition-colors" />
              </Link>

              <button 
                onClick={handleLogout}
                className="p-2.5 bg-[#0E1726] border border-[#1E293B] rounded-lg hover:bg-rose-500/15 hover:border-rose-500/40 transition-all group flex items-center justify-center cursor-pointer"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="w-4 h-4 text-slate-400 group-hover:text-rose-400 transition-colors" />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 pt-10 space-y-8 relative z-10">
          
          {/* EchelonX "Proven Results" Style KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0E1726]/90 backdrop-blur border border-[#1E293B] rounded-2xl p-6 flex flex-col justify-between shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Review Prompts Sent</span>
                <Star className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-black text-white mt-3 tabular-nums">{totalReviewsSent}</div>
            </div>

            <div className="bg-[#0E1726]/90 backdrop-blur border border-[#1E293B] rounded-2xl p-6 flex flex-col justify-between shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">6–12 Mo Rebooks Queued</span>
                <Repeat className="w-4 h-4 text-[#00D2FF]" />
              </div>
              <div className="text-3xl font-black text-[#00D2FF] mt-3 tabular-nums">{scheduledRebooks}</div>
            </div>

            <div 
              onClick={() => setActiveTab('leads')}
              className="bg-[#0E1726]/90 backdrop-blur border border-[#1E293B] hover:border-[#00D2FF]/60 cursor-pointer rounded-2xl p-6 flex flex-col justify-between transition-all shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  24/7 Voice Calls {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                </span>
                <Phone className="w-4 h-4 text-[#00D2FF]" />
              </div>
              <div className="text-3xl font-black text-white mt-3 tabular-nums">
                {isProAllowed ? totalCalls : 'PRO'}
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('leads')}
              className="bg-[#0E1726]/90 backdrop-blur border border-[#1E293B] hover:border-rose-500/60 cursor-pointer rounded-2xl p-6 flex flex-col justify-between transition-all shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  Emergencies Triaged {!isProAllowed && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                </span>
                <AlertCircle className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-3xl font-black text-rose-400 mt-3 tabular-nums">
                {isProAllowed ? emergencies : 'PRO'}
              </div>
            </div>
          </div>

          {/* TAB 1: REVIEW & REBOOK BOT */}
          {activeTab === 'rebook' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* 10-Second Post-Job Quick Add */}
                <div className="lg:col-span-2 bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-8 shadow-xl">
                  <div className="mb-6">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#00D2FF]/15 border border-[#00D2FF]/30 text-[#00D2FF] text-[11px] font-bold uppercase tracking-wider mb-2">
                      Post-Job Automation
                    </span>
                    <h2 className="text-2xl font-black text-white">
                      Send 30-Second Review SMS & <span className="text-[#00D2FF]">Schedule Rebook</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Enter the client's phone number as soon as a job finishes. Pathu.Ai texts them a thank-you with your Google Review link and schedules an automatic repeat-service check-in.
                    </p>
                  </div>

                  <form onSubmit={handleQuickAddCustomer} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Customer Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Mike Peterson"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#00D2FF] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Customer Mobile Phone</label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. +13015550199"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#00D2FF] focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Job Completed</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Tankless Water Heater Flush"
                          value={jobType}
                          onChange={(e) => setJobType(e.target.value)}
                          className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#00D2FF] focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Auto-Rebook Follow-Up Timer</label>
                        <select
                          value={rebookMonths}
                          onChange={(e) => setRebookMonths(Number(e.target.value))}
                          className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 text-sm text-white focus:border-[#00D2FF] focus:outline-none transition-colors"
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
                      className="w-full py-4 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 font-black rounded-lg text-sm shadow-[0_0_25px_rgba(0,210,255,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {loadingAction === 'quick-add' ? (
                        <>
                          <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[10px] font-black text-white animate-spin">P</div>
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
                  <div className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-6 space-y-4 shadow-xl">
                    <div className="flex items-center gap-2 text-[#00D2FF] text-xs font-bold uppercase tracking-wider">
                      <Upload className="w-4 h-4" /> Bulk Client Import
                    </div>
                    <h3 className="text-base font-bold text-white">1-Click Past Client CSV Upload</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Export past customers from Jobber, QuickBooks, Square, or Excel (<code className="text-[#00D2FF] font-mono">Name, Phone, Service</code>) to send review requests and queue {rebookMonths}-month repeat job texts.
                    </p>

                    <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sendReviewOnCsv}
                        onChange={(e) => setSendReviewOnCsv(e.target.checked)}
                        className="rounded border-[#1E293B] bg-[#060B14] text-[#00D2FF] w-4 h-4"
                      />
                      Send Google Review SMS immediately on import
                    </label>

                    <label className="w-full py-3 px-4 bg-[#060B14] hover:bg-[#162238] border border-[#00D2FF]/40 rounded-lg text-xs font-bold text-[#00D2FF] flex items-center justify-center gap-2 cursor-pointer transition-all">
                      {loadingAction === 'csv-upload' ? (
                        <>
                          <div className="w-3.5 h-3.5 rounded bg-blue-600 flex items-center justify-center text-[8px] font-black text-white animate-spin">P</div>
                          Importing Clients...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-[#00D2FF]" /> Upload CSV Client List
                        </>
                      )}
                      <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" disabled={loadingAction === 'csv-upload'} />
                    </label>
                  </div>

                  {/* Google Review URL Configuration */}
                  <form onSubmit={handleSaveReviewSettings} className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-6 space-y-4 shadow-xl">
                    <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                      <Star className="w-4 h-4" /> Review Destination
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-200 mb-2">Your Google Business Review Link</label>
                      <input
                        type="url"
                        placeholder="https://g.page/r/your-shop/review"
                        value={googleReviewUrl}
                        onChange={(e) => setGoogleReviewUrl(e.target.value)}
                        className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#00D2FF] outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loadingAction === 'save-review-settings'}
                      className="w-full py-2.5 bg-[#060B14] hover:bg-[#162238] text-white border border-[#1E293B] rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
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
              <div className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-8 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Repeat className="w-5 h-5 text-[#00D2FF]" /> Automated Past Client <span className="text-[#00D2FF]">Rebooking Queue</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Pathu.Ai automatically texts these past customers when their follow-up date arrives to book repeat tune-ups and service calls.
                    </p>
                  </div>
                  <button
                    onClick={handleRunRebookCheck}
                    disabled={loadingAction === 'run-cron'}
                    className="px-4 py-2.5 bg-[#00D2FF]/15 hover:bg-[#00D2FF]/25 text-[#00D2FF] border border-[#00D2FF]/40 rounded-lg text-xs font-bold transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                  >
                    {loadingAction === 'run-cron' ? (
                      <>
                        <div className="w-3.5 h-3.5 rounded bg-blue-600 flex items-center justify-center text-[8px] font-black text-white animate-spin">P</div>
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
                  <div className="text-center py-12 border border-dashed border-[#1E293B] rounded-xl bg-[#060B14]/60">
                    <Repeat className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-slate-300">No past clients queued yet.</p>
                    <p className="text-xs text-slate-500 mt-1">Add your first completed job above or upload a CSV list to start generating 5-star reviews and repeat bookings.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#1E293B] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <th scope="col" className="py-3.5 px-4">Customer</th>
                          <th scope="col" className="py-3.5 px-4">Phone</th>
                          <th scope="col" className="py-3.5 px-4">Last Service</th>
                          <th scope="col" className="py-3.5 px-4">Google Review SMS</th>
                          <th scope="col" className="py-3.5 px-4">Next Auto-Rebook Text</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1E293B]/60 text-sm tabular-nums">
                        {pastClients.map((client) => (
                          <tr key={client.id} className="hover:bg-[#162238]/50 transition-colors">
                            <td className="py-3.5 px-4 font-semibold text-white">{client.customer_name}</td>
                            <td className="py-3.5 px-4 font-mono text-xs text-slate-400">{client.customer_phone}</td>
                            <td className="py-3.5 px-4 text-slate-200">{client.service_performed}</td>
                            <td className="py-3.5 px-4">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                <Check className="w-3 h-3" /> Sent
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[#00D2FF] font-mono">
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
              <div className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-8 space-y-6 shadow-xl">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#00D2FF]/15 border border-[#00D2FF]/30 text-[#00D2FF] text-[11px] font-bold uppercase tracking-wider mb-2">
                    Local SEO Engine
                  </span>
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400" /> AI Google <span className="text-[#00D2FF]">Review Responder</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Boost your local Google Map Pack rankings by replying to every customer review with natural local service keywords.
                  </p>
                </div>

                <form onSubmit={handleDraftReview} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Customer Name</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. John Doe" 
                        value={reviewInput.name} 
                        onChange={(e) => setReviewInput({ ...reviewInput, name: e.target.value })} 
                        className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#00D2FF] outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Star Rating</label>
                      <select 
                        value={reviewInput.rating} 
                        onChange={(e) => setReviewInput({ ...reviewInput, rating: e.target.value })} 
                        className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 text-sm text-white focus:border-[#00D2FF] outline-none"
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
                    <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Customer's Review Text</label>
                    <textarea 
                      rows={4} 
                      required 
                      placeholder="Paste the customer's Google review here..." 
                      value={reviewInput.text} 
                      onChange={(e) => setReviewInput({ ...reviewInput, text: e.target.value })} 
                      className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-[#00D2FF] outline-none resize-none" 
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={loadingAction === 'review-draft'} 
                    className="w-full bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 font-black py-3.5 rounded-lg text-sm transition-all shadow-[0_0_20px_rgba(0,210,255,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loadingAction === 'review-draft' ? (
                      <>
                        <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[10px] font-black text-white animate-spin">P</div>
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

              <div className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-8 flex flex-col shadow-xl">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Send className="w-4 h-4 text-[#00D2FF]" /> Generated Owner Response
                </h3>
                {reviewDraft ? (
                  <div className="bg-[#060B14] border border-[#1E293B] p-6 rounded-xl flex-1 flex flex-col justify-between gap-4">
                    <p className="text-slate-100 text-sm whitespace-pre-wrap leading-relaxed">{reviewDraft}</p>
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#1E293B]">
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(reviewDraft);
                          setSuccessBanner('Review reply copied to clipboard!');
                          setTimeout(() => setSuccessBanner(null), 3000);
                        }} 
                        className="inline-flex items-center gap-1.5 text-xs font-black bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 px-4 py-2 rounded-lg transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" /> Copy Reply
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-[#1E293B] rounded-xl bg-[#060B14]/60">
                    <Star className="w-8 h-8 text-slate-600 mb-3" />
                    <p className="text-slate-400 text-sm font-medium">Paste a review on the left to generate a local-SEO optimized owner response.</p>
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
                    <span className="text-xs font-bold text-[#00D2FF] uppercase tracking-wider">Live Dispatch Feed</span>
                    <h2 className="text-xl font-black text-white mt-0.5">
                      24/7 AI Voice Receptionist — <span className="text-[#00D2FF]">Lead Pipeline</span>
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-[#00D2FF] bg-[#0E1726] border border-[#1E293B] px-3 py-1.5 rounded-lg">
                    Active Line: {businessPhone}
                  </span>
                </div>

                {initialLeads.length === 0 ? (
                  <div className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-12 text-center shadow-xl">
                    <PhoneCall className="w-8 h-8 text-[#00D2FF] mx-auto mb-3" />
                    <p className="text-base font-bold text-white">No inbound calls logged yet</p>
                    <p className="text-xs text-slate-400 mt-1">Call your active line ({businessPhone}) to test Ruth's live triage and instant SMS dispatch.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {initialLeads.map((lead: any) => {
                      const smsResult = aiOutput[`sms-${lead.id}`];
                      const quoteResult = aiOutput[`quote-${lead.id}`];
                      const isEmergency = lead.triage_priority === 'Emergency' || lead.urgency === 'emergency';

                      return (
                        <div key={lead.id} className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-6 transition-all shadow-xl">
                          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <span className="font-bold text-base text-white">{lead.customer_name || lead.caller_name || 'Inbound Caller'}</span>
                                <a 
                                  href={`tel:${lead.customer_phone || lead.caller_phone}`}
                                  className="text-xs text-[#00D2FF] hover:underline font-mono bg-[#060B14] border border-[#1E293B] px-2.5 py-1 rounded-md"
                                >
                                  {lead.customer_phone || lead.caller_phone}
                                </a>
                                {isEmergency ? (
                                  <span className="inline-flex items-center gap-1 bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                    <AlertTriangle className="w-3 h-3" /> Emergency
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 bg-[#00D2FF]/15 text-[#00D2FF] border border-[#00D2FF]/30 text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                                    {lead.triage_priority || 'Standard'}
                                  </span>
                                )}
                              </div>
                              <p className="text-slate-200 text-sm mt-2 flex items-start gap-2">
                                <PhoneMissed className="w-4 h-4 text-[#00D2FF] shrink-0 mt-0.5" /> 
                                <span>"{lead.content_summary || lead.issue_description || lead.issue}"</span>
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                              <button 
                                onClick={() => handleGenerateSMS(lead)} 
                                disabled={loadingAction === `sms-${lead.id}`} 
                                className="flex items-center gap-2 px-4 py-2.5 bg-[#060B14] hover:bg-[#162238] text-[#00D2FF] border border-[#00D2FF]/40 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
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
                                className="flex items-center gap-2 px-4 py-2.5 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 rounded-lg text-xs font-black transition-all cursor-pointer disabled:opacity-50"
                              >
                                {loadingAction === `quote-${lead.id}` ? (
                                  <>
                                    <div className="w-3.5 h-3.5 rounded bg-blue-600 flex items-center justify-center text-[8px] font-black text-white animate-spin">P</div>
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
                            <div className="mt-5 pt-5 border-t border-[#1E293B] bg-[#060B14] p-4 rounded-xl space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#00D2FF] uppercase tracking-wider flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5" /> Smart Triage SMS Draft
                                </span>
                                {typeof smsResult === 'object' && (
                                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                                    <span>Lang: {smsResult.detectedLanguage || 'English'}</span>
                                    <span>•</span>
                                    <span className="text-[#00D2FF]">{smsResult.urgencyTag || 'STANDARD'}</span>
                                  </div>
                                )}
                              </div>
                              <p className="text-sm text-white font-sans">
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
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0E1726] hover:bg-[#162238] border border-[#1E293B] rounded-lg text-xs font-bold text-[#00D2FF] cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" /> Copy SMS
                                </button>
                              </div>
                            </div>
                          )}

                          {/* AI Quote Result Output */}
                          {quoteResult && (
                            <div className="mt-5 pt-5 border-t border-[#1E293B] bg-[#060B14] p-5 rounded-xl space-y-4">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-[#00D2FF] uppercase tracking-wider flex items-center gap-1.5">
                                  <DollarSign className="w-4 h-4" /> {String(quoteResult?.title || 'Preliminary Estimate')}
                                </span>
                                <span className="text-white font-black text-lg tabular-nums">
                                  ${String(quoteResult?.total || '0')}
                                </span>
                              </div>
                              {Array.isArray(quoteResult?.lineItems) && (
                                <div className="divide-y divide-[#1E293B] text-xs">
                                  {quoteResult.lineItems.map((item: any, idx: number) => (
                                    <div key={idx} className="py-2 flex justify-between text-slate-200 tabular-nums">
                                      <span>{item.label || item.item}</span>
                                      <span className="font-mono">${item.amount ?? item.cost}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <p className="text-[11px] text-slate-400">{quoteResult?.notes || quoteResult?.disclaimer}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              /* ECHELONX STYLE CALL AGENT / UPGRADE CARD FOR STARTER USERS */
              <div className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-10 md:p-14 text-center max-w-2xl mx-auto shadow-[0_0_50px_rgba(0,210,255,0.12)] space-y-6">
                <div className="w-16 h-16 rounded-full bg-blue-600/20 border-2 border-[#00D2FF] flex items-center justify-center mx-auto text-[#00D2FF] relative">
                  <User className="w-8 h-8" />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0E1726] flex items-center justify-center">
                    <Phone className="w-2.5 h-2.5 text-slate-950" />
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="px-3.5 py-1 rounded-full bg-[#00D2FF]/15 border border-[#00D2FF]/30 text-[#00D2FF] text-xs font-bold uppercase tracking-wider">
                    Pro Suite • 24/7 Voice AI Front Desk
                  </span>
                  <h3 className="text-2xl md:text-3xl font-black text-white pt-2">
                    Unlock Your 24/7 <span className="text-[#00D2FF]">AI Voice Agent</span>
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed max-w-lg mx-auto">
                    Your Review & Rebook Bot is active! Ready to stop losing $1,500+ after-hours jobs to voicemail? Upgrade to Pro to unlock <strong className="text-white">Ruth</strong>—our realistic AI voice receptionist that answers missed calls 24/7, triages emergencies, and texts callers your booking link automatically.
                  </p>
                </div>

                {/* EchelonX "Call Us / Call AI Agent" Box */}
                <div className="p-6 rounded-2xl bg-[#060B14] border border-[#1E293B] max-w-sm mx-auto space-y-3">
                  <div className="text-sm font-bold text-white">Call Us — Test Live AI Agent</div>
                  <a
                    href="tel:+13019006449"
                    className="w-full py-3 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 font-black rounded-lg flex items-center justify-center gap-2 text-sm transition-all shadow-[0_0_20px_rgba(0,210,255,0.3)]"
                  >
                    <Bot className="w-4 h-4" /> Call AI Agent: (301) 900-6449
                  </a>
                </div>

                <div className="pt-2">
                  <Link 
                    href="/pricing" 
                    className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-8 py-4 rounded-xl text-sm transition-all shadow-md"
                  >
                    <Sparkles className="w-4 h-4" /> Upgrade to 24/7 AI Voice Receptionist ($297/mo)
                  </Link>
                </div>
              </div>
            )
          )}

        </main>
      </div>

      {/* EchelonX Style Bouncing Bot Emoji in Bottom-Right Corner */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen ? (
          <button
            onClick={() => setIsChatOpen(true)}
            aria-label="Open AI Assistant"
            className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 p-1 shadow-[0_0_30px_rgba(37,99,235,0.6)] animate-bounce cursor-pointer relative group"
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center border-2 border-blue-400">
              <Bot className="w-8 h-8 text-blue-600" />
            </div>
            <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#060B14]" />
          </button>
        ) : (
          <div className="w-80 sm:w-96 rounded-2xl bg-[#0E1726] border border-[#1E293B] shadow-2xl overflow-hidden flex flex-col h-[440px]">
            <div className="bg-[#060B14] px-4 py-3.5 border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-blue-400">
                  <Bot className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Pathu.Ai Command Bot</h4>
                  <span className="text-[10px] text-[#00D2FF] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online
                  </span>
                </div>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#060B14]/70 text-xs">
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[82%] px-3.5 py-2.5 rounded-xl leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#00D2FF] text-slate-950 font-semibold'
                      : 'bg-[#0E1726] text-slate-200 border border-[#1E293B]'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[9px] font-black text-white animate-spin">P</div>
                  Ruth is thinking...
                </div>
              )}
            </div>

            <form onSubmit={sendAssistantChat} className="p-3 bg-[#0E1726] border-t border-[#1E293B] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask Ruth anything..."
                className="flex-1 bg-[#060B14] border border-[#1E293B] rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#00D2FF] outline-none"
              />
              <button type="submit" disabled={chatLoading} className="px-3 py-2 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 font-bold rounded-lg cursor-pointer">
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

    </div>
  );
}