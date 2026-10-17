'use client';

export const metadata = {
  title: 'AI Receptionist & Missed Call Answering for Home Service Contractors | Pathu.Ai',
  description: 'Stop losing plumbing, HVAC, and electrical jobs to missed calls. Pathu.Ai answers 24/7, captures intake info, and automates 5-star Google reviews in 30 seconds.',
  keywords: 'missed call answering service, AI receptionist for HVAC, plumbing answering service, automated contractor booking',
}
import { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  PhoneCall, 
  Send, 
  Bot, 
  User, 
  X, 
  Star,
  Repeat,
  Check,
  Calendar,
  Mail
} from 'lucide-react';

export default function LandingPage() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([
    { 
      role: 'assistant', 
      text: "Hi there! I'm Ruth from Pathu.Ai. Ask me how our $97/mo Google Review & Rebooking Bot works, or test our 24/7 emergency call triage!" 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    const updatedMessages = [...messages, { role: 'user', text: userMessage }];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
  action: 'chat',
  payload: { message: userMessage, history: messages }
}),
      });
      const data = await res.json();

      if (data.success || data.result) {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.result || data.reply }]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: "Thanks for reaching out! We'll be in touch soon." }]);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, { role: 'assistant', text: "Connection error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060B14] text-white font-sans selection:bg-[#00D2FF]/30 relative flex flex-col justify-between overflow-x-hidden">
      
      {/* EchelonX Style Sticky Top Navigation */}
      <nav className="border-b border-[#1E293B] bg-[#060B14]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-[#00D2FF] flex items-center justify-center font-black text-white text-xl shadow-[0_0_20px_rgba(0,210,255,0.4)]">
              P
            </div>
            <span className="text-xl font-black tracking-tight text-white">
              Pathu <span className="text-[#00D2FF]">AI</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <Link href="/" className="text-white hover:text-[#00D2FF] transition-colors">Home</Link>
            <a href="#services" className="hover:text-[#00D2FF] transition-colors">Services</a>
            <a href="#proven-results" className="hover:text-[#00D2FF] transition-colors">Proven Results</a>
            <a href="#the-math" className="hover:text-[#00D2FF] transition-colors">The Math</a>
            <Link href="/pricing" className="text-[#00D2FF] border-b-2 border-[#00D2FF] pb-0.5">Pricing</Link>
            <Link href="/login" className="hover:text-[#00D2FF] transition-colors">Sign In</Link>
          </div>

          <div className="flex items-center gap-3">
            <a 
              href="https://calendar.app.google/JXDTMM8uyAmX7WXx9"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 text-sm font-black rounded-lg transition-all shadow-[0_0_20px_rgba(0,210,255,0.3)]"
            >
              Book a Call
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section with Exact EchelonX Vertical Light Beam + Perspective Cyber Grid */}
      <main className="relative overflow-hidden pt-20 pb-24">
        {/* Central Vertical Cyan Light Beam */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[3px] h-[440px] bg-gradient-to-b from-transparent via-[#00D2FF] to-[#00D2FF] blur-[1px] pointer-events-none" />
        <div className="absolute top-[380px] left-1/2 -translate-x-1/2 w-full h-[2px] bg-gradient-to-r from-transparent via-[#00D2FF] to-transparent shadow-[0_0_30px_#00D2FF] pointer-events-none" />
        <div className="absolute top-[320px] left-1/2 -translate-x-1/2 w-[380px] h-[120px] bg-[#00D2FF]/30 blur-[60px] rounded-full pointer-events-none" />

        {/* Perspective Cyber Circuit Floor */}
        <div 
          className="absolute top-[380px] inset-x-0 h-[190px] opacity-40 pointer-events-none border-t border-[#00D2FF]/50"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(0, 210, 255, 0.35) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(217, 70, 239, 0.25) 1px, transparent 1px)
            `,
            backgroundSize: '50px 26px',
            transform: 'perspective(350px) rotateX(68deg)',
            transformOrigin: 'top center'
          }}
        />
        
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#00D2FF] text-slate-950 text-xs font-black uppercase tracking-wider mb-6 shadow-[0_0_25px_rgba(0,210,255,0.4)]">
            Comprehensive AI Solutions for Contractors
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.08] mb-6 text-white">
            Transform Your Business with <br />
            <span className="text-[#00D2FF]">
              Cutting-Edge AI
            </span>
          </h1>
          
          <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            From automated 30-second Google review texts and 6–12 month client rebooking to 24/7 AI voice receptionists, we deliver measurable revenue and competitive advantage.
          </p>

          <div className="mb-16">
            <a 
              href="https://calendar.app.google/JXDTMM8uyAmX7WXx9"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 font-black text-sm rounded-xl transition-all shadow-[0_0_30px_rgba(0,210,255,0.4)] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" /> Schedule Consultation
            </a>
          </div>

          {/* Exact EchelonX "Call Us / Call AI Agent" Center Box */}
          <div className="max-w-sm mx-auto p-8 rounded-2xl bg-[#0E1726]/95 border border-[#1E293B] shadow-[0_0_50px_rgba(0,0,0,0.8)] relative mb-20">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mx-auto mb-4 text-white relative shadow-lg">
              <User className="w-8 h-8" />
              <div className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-[#00D2FF] border-2 border-white" />
              <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0E1726] flex items-center justify-center">
                <PhoneCall className="w-2.5 h-2.5 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-black text-white mb-4">Receptionist Demo</h3>
            <a 
              href="tel:+13019006449"
              className="w-full py-3 px-6 bg-[#00B8D9] hover:bg-[#00D2FF] text-white font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
            >
              <Bot className="w-4 h-4" /> Call AI Agent: (301) 900-6449
            </a>
          </div>

          {/* Dual Core Tiers Preview */}
          <div id="services" className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
            <div className="p-8 rounded-2xl bg-[#0E1726]/95 border border-[#1E293B] flex flex-col justify-between shadow-xl">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Starter Tier • $97/mo</span>
                <h3 className="text-2xl font-black text-white mt-1 mb-2">Review & Rebooking Bot</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-5">
                  Texts customers right after job completion for a 30-second Google review, plus automated 6–12 month repeat service text sequences.
                </p>
                <div className="space-y-2.5 text-xs text-slate-200 mb-6">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00D2FF]" /> 1-Click Jobber & Square CSV Import</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00D2FF]" /> AI Review Reply Generator</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00D2FF]" /> 1 Extra Job Pays For Your Entire Year</div>
                </div>
              </div>
              <Link href="/pricing" className="w-full py-3.5 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 font-black text-sm rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer">
                Start 14-Day Free Trial ($97/mo) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-8 rounded-2xl bg-[#0E1726]/95 border-2 border-[#00D2FF] flex flex-col justify-between shadow-[0_0_35px_rgba(0,210,255,0.15)]">
              <div>
                <span className="text-xs font-bold text-[#00D2FF] uppercase tracking-wider">Pro Tier • $297/mo</span>
                <h3 className="text-2xl font-black text-white mt-1 mb-2">24/7 AI Voice Receptionist</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-5">
                  Full voice infrastructure answering missed calls in 2 rings, triaging emergencies, and dispatching booking links instantly.
                </p>
                <div className="space-y-2.5 text-xs text-slate-200 mb-6">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00D2FF]" /> Dedicated Telnyx Business Line</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00D2FF]" /> Smart Triage SMS & AI Quoting Engine</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-[#00D2FF]" /> Everything in Review & Rebook Bot</div>
                </div>
              </div>
              <Link href="/pricing" className="w-full py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md">
                Unlock Pro Voice Suite ($297/mo) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* EchelonX "Proven Results" Metrics Band */}
      <section id="proven-results" className="border-t border-[#1E293B] bg-[#0A1120] py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-3">
            Proven <span className="text-[#00D2FF]">Results</span>
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto mb-14">
            Real metrics from actual client implementations
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-8 rounded-2xl bg-[#060B14] border border-[#1E293B]">
              <div className="text-4xl sm:text-5xl font-black text-[#00D2FF] mb-2 tabular-nums">5x</div>
              <div className="text-sm font-bold text-white mb-1">More Google Reviews</div>
              <p className="text-xs text-slate-400">Captured within 30 days of automated post-job SMS prompting.</p>
            </div>

            <div className="p-8 rounded-2xl bg-[#060B14] border border-[#1E293B]">
              <div className="text-4xl sm:text-5xl font-black text-emerald-400 mb-2 tabular-nums">100%</div>
              <div className="text-sm font-bold text-white mb-1">Missed Calls Answered</div>
              <p className="text-xs text-slate-400">Zero voicemail drop-offs during after-hours emergencies.</p>
            </div>

            <div className="p-8 rounded-2xl bg-[#060B14] border border-[#1E293B]">
              <div className="text-4xl sm:text-5xl font-black text-[#00D2FF] mb-2 tabular-nums">&lt;60s</div>
              <div className="text-sm font-bold text-white mb-1">Booking Link Delivery</div>
              <p className="text-xs text-slate-400">Instant scheduling link texted to callers upon hangup.</p>
            </div>

            <div className="p-8 rounded-2xl bg-[#060B14] border border-[#1E293B]">
              <div className="text-4xl sm:text-5xl font-black text-amber-400 mb-2 tabular-nums">$97</div>
              <div className="text-sm font-bold text-white mb-1">All-In Starter Entry</div>
              <p className="text-xs text-slate-400">One extra tune-up or service call pays for your entire year.</p>
            </div>
          </div>
        </div>
      </section>

      {/* THE MATH: What Answering The Phone Actually Costs (Matching Reference Screenshot) */}
      <section id="the-math" className="border-t border-[#1E293B] py-24 bg-[#060B14]">
        <div className="max-w-3xl mx-auto px-6">
          <div className="mb-12">
            <span className="text-xs font-bold text-[#00D2FF] uppercase tracking-widest">THE MATH</span>
            <h2 className="text-3xl sm:text-5xl font-black text-white mt-2 tracking-tight uppercase leading-[1.05]">
              WHAT ANSWERING THE <br /> PHONE ACTUALLY COSTS.
            </h2>
          </div>

          <div className="space-y-6">
            {/* Card 1 */}
            <div className="p-8 rounded-2xl bg-[#0E1726] border border-[#1E293B] shadow-lg">
              <h3 className="text-lg font-bold text-white mb-1">Full-time receptionist</h3>
              <div className="text-3xl sm:text-4xl font-black text-[#00D2FF] mb-5">$40,000+/yr</div>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">–</span> 40 hours a week — off at 5pm, right when the after-hours calls start</li>
                <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">–</span> Sick days, holidays, turnover</li>
                <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">–</span> One line at a time</li>
              </ul>
            </div>

            {/* Card 2 */}
            <div className="p-8 rounded-2xl bg-[#0E1726] border border-[#1E293B] shadow-lg">
              <h3 className="text-lg font-bold text-white mb-1">Answering service</h3>
              <div className="text-3xl sm:text-4xl font-black text-[#00D2FF] mb-5">$300+/mo</div>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">–</span> Reads a script, takes a message</li>
                <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">–</span> Can't answer real questions, can't book a job</li>
                <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">–</span> Your customer still waits for a callback</li>
              </ul>
            </div>

            {/* Card 3: Pathu.Ai Grid Box with Book A Call */}
            <div 
              className="p-8 sm:p-10 rounded-2xl bg-[#0A1428] border-2 border-[#00D2FF] shadow-[0_0_40px_rgba(0,210,255,0.18)] relative overflow-hidden"
              style={{
                backgroundImage: `linear-gradient(to right, rgba(0, 210, 255, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 210, 255, 0.07) 1px, transparent 1px)`,
                backgroundSize: '28px 28px'
              }}
            >
              <div className="relative z-10">
                <div className="text-sm font-bold text-[#00D2FF] mb-2">Pathu.Ai</div>
                <h3 className="text-2xl sm:text-3xl font-black text-white mb-6 leading-snug">
                  A fraction of one month's <br /> missed calls
                </h3>
                <ul className="space-y-3 text-sm text-slate-200 mb-8">
                  <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">+</span> On every line, 24/7</li>
                  <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">+</span> Books jobs straight into your calendar & captures 5-star reviews</li>
                  <li className="flex items-start gap-3"><span className="text-[#00D2FF] font-bold">+</span> Live in days, not months</li>
                </ul>
                <a 
                  href="https://calendar.app.google/JXDTMM8uyAmX7WXx9" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-4 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 font-black text-sm rounded-xl transition-all shadow-[0_0_25px_rgba(0,210,255,0.4)] cursor-pointer"
                >
                  <Calendar className="w-4 h-4" /> See the numbers on a call (Book Google Meet) &rsaquo;
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EchelonX Style Bouncing Chatbot Emoji in Bottom Right */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen && (
          <button 
            onClick={() => setIsChatOpen(true)}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 p-1 shadow-[0_0_30px_rgba(37,99,235,0.7)] flex items-center justify-center transition-all animate-bounce cursor-pointer group relative"
            title="Chat with Ruth"
            aria-label="Open AI Chat"
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center border-2 border-blue-400">
              <Bot className="w-8 h-8 text-blue-600" />
            </div>
            <div className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#060B14]" />
          </button>
        )}

        {isChatOpen && (
          <div className="w-80 sm:w-96 animate-in fade-in slide-in-from-bottom-5 duration-200">
            <div className="rounded-2xl bg-[#0E1726] border border-[#1E293B] shadow-2xl overflow-hidden flex flex-col h-[480px]">
              <div className="bg-[#060B14] px-5 py-4 border-b border-[#1E293B] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-blue-400">
                    <Bot className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Pathu.Ai Live Demo</h3>
                    <p className="text-[11px] text-[#00D2FF] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Online • Instant Triage
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#0E1726] hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#060B14]">
                {messages.map((m, i) => (
                  <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-blue-600 shrink-0">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}
                    <div className={`max-w-[80%] px-4 py-2.5 rounded-xl text-xs leading-relaxed ${
                      m.role === 'user' 
                        ? 'bg-[#00D2FF] text-slate-950 font-semibold rounded-br-none' 
                        : 'bg-[#0E1726] text-slate-200 border border-[#1E293B] rounded-bl-none'
                    }`}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-xs text-slate-400 italic px-2">
                    <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[9px] font-black text-white animate-spin">P</div>
                    Ruth is typing...
                  </div>
                )}
              </div>

              <form onSubmit={sendMessage} className="p-3 bg-[#0E1726] border-t border-[#1E293B] flex gap-2">
                <input 
                  type="text" 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  placeholder="Ask about our $97 Review Bot or 24/7 Voice AI..." 
                  className="flex-1 bg-[#060B14] border border-[#1E293B] rounded-lg px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
                />
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-4 py-2.5 bg-[#00D2FF] hover:bg-[#38E0FF] disabled:opacity-50 text-slate-950 font-bold rounded-lg transition-all flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Exact EchelonX Style 4-Column Footer Directory */}
      <footer className="border-t border-[#1E293B] bg-[#0A1120] py-16">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-[#00D2FF] flex items-center justify-center font-black text-white text-lg">P</div>
              <span className="text-xl font-black text-white">Pathu <span className="text-[#00D2FF]">AI</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-powered transformation for modern home service businesses across Plumbing, HVAC, Electrical, and Roofing sectors.
            </p>
          </div>

          {/* Col 2: Plans & Services Directory */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white">Plans & Services</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link href="/pricing" className="hover:text-[#00D2FF] transition-colors">Starter: Review & Rebook Bot ($97/mo)</Link></li>
              <li><Link href="/pricing" className="hover:text-[#00D2FF] transition-colors">Pro: 24/7 AI Voice Receptionist ($297/mo)</Link></li>
              <li><Link href="/pricing" className="hover:text-[#00D2FF] transition-colors">Elite: Multi-Location Command ($497/mo)</Link></li>
              <li><Link href="/dashboard" className="hover:text-[#00D2FF] transition-colors">Contractor Command Dashboard</Link></li>
              <li><a href="#proven-results" className="hover:text-[#00D2FF] transition-colors">Real Client Metrics & Stats</a></li>
            </ul>
          </div>

          {/* Col 3: Company & Pages Directory */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white">Platform Directory</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link href="/" className="hover:text-[#00D2FF] transition-colors">Home</Link></li>
              <li><Link href="/pricing" className="hover:text-[#00D2FF] transition-colors">Pricing & Free Trial</Link></li>
              <li><Link href="/onboarding" className="hover:text-[#00D2FF] transition-colors">Business Line Setup</Link></li>
              <li><Link href="/login" className="hover:text-[#00D2FF] transition-colors">Contractor Sign In</Link></li>
              <li><a href="#the-math" className="hover:text-[#00D2FF] transition-colors">Cost Comparison Math</a></li>
            </ul>
          </div>

          {/* Col 4: Contact & Call AI Agent Button (Matches EchelonX Footer) */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white">Contact</h4>
            <div className="space-y-2 text-xs text-slate-400">
              <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#00D2FF]" /> support@pathuai.site</p>
              <p className="flex items-center gap-2"><PhoneCall className="w-3.5 h-3.5 text-[#00D2FF]" /> Live Demo: (301) 900-6449</p>
            </div>
            <a 
              href="tel:+13019006449"
              className="w-full py-3 px-4 bg-[#00B8D9] hover:bg-[#00D2FF] text-white font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
            >
              <Bot className="w-4 h-4" /> Call AI Agent
            </a>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Pathu AI. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}