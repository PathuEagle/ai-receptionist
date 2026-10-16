'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  PhoneCall, 
  Send, 
  Bot, 
  User, 
  MessageSquare, 
  X, 
  Star,
  Repeat,
  Check,
  Calendar,
  ShieldAlert,
  Clock,
  TrendingUp,
  Sparkles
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
          payload: { message: userMessage }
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
    <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA] font-sans selection:bg-blue-600/30 relative flex flex-col justify-between overflow-x-hidden">
      
      {/* Navigation */}
      <nav className="border-b border-[#2A2A2F] bg-[#0A0A0B]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white text-xl shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              P
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Pathu<span className="text-[#60A5FA]">.Ai</span></span>
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/pricing" className="text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors">
              Pricing
            </Link>
            <Link href="/login" className="text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors">
              Sign In
            </Link>
            <a 
              href="tel:+13019006449" 
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-all flex items-center gap-2 shadow-sm"
            >
              <PhoneCall className="w-4 h-4" /> 
              <span>Test Live Voice AI</span>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section with EchelonX Cyber Horizon Atmosphere */}
      <main className="relative overflow-hidden pt-24 pb-28">
        {/* Cyber Grid Background Atmosphere */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-[#0A0A0B] to-[#0A0A0B] pointer-events-none" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[1000px] h-[350px] bg-gradient-to-r from-blue-600/10 via-cyan-500/20 to-blue-600/10 blur-[140px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121214] border border-[#2A2A2F] text-[#60A5FA] text-xs font-semibold uppercase tracking-wider mb-6">
            AI Voice & Review Infrastructure for Modern Contractors
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-6 text-white">
            Transform Your Business with <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-300">
              Cutting-Edge AI Receptionists
            </span>
          </h1>
          
          <p className="text-base sm:text-lg text-[#A1A1AA] max-w-2xl mx-auto mb-12 leading-relaxed">
            Automatically text finished jobs to capture 5-star Google reviews in 30 seconds, auto-rebook past clients every 6–12 months, and let our 24/7 AI Voice Receptionist handle overflow and after-hours emergency dispatch.
          </p>

          {/* Interactive Call Agent Card (EchelonX Style) */}
          <div className="max-w-md mx-auto p-8 rounded-2xl bg-[#121214] border border-[#2A2A2F] shadow-2xl relative mb-16">
            <div className="w-16 h-16 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center mx-auto mb-4 text-[#60A5FA] relative">
              <User className="w-8 h-8" />
              <div className="absolute top-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#121214] animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Call Our Live AI Agent</h3>
            <p className="text-xs text-[#A1A1AA] mb-6">Test Ruth instantly. Pretend your AC broke or your pipe burst and hear professional voice triage live.</p>
            <a 
              href="tel:+13019006449"
              className="w-full py-3.5 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/30 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" /> Call AI Agent: (301) 900-6449
            </a>
          </div>

          {/* Dual Core Tiers Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
            <div className="p-7 rounded-2xl bg-[#121214] border border-[#2A2A2F] flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Starter Tier • $97/mo</span>
                <h3 className="text-xl font-bold text-white mt-1 mb-2">Review & Rebooking Bot</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
                  Texts customers right after job completion for a 30-second Google review, plus automated 6–12 month repeat service text sequences.
                </p>
                <div className="space-y-2 text-xs text-[#FAFAFA] mb-6">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 1-Click Jobber & Square CSV Import</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> AI Review Reply Generator</div>
                </div>
              </div>
              <Link href="/pricing" className="w-full py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer">
                Start 14-Day Free Trial ($97/mo) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="p-7 rounded-2xl bg-[#121214] border border-blue-600/50 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-wider">Pro Tier • $297/mo</span>
                <h3 className="text-xl font-bold text-white mt-1 mb-2">24/7 AI Voice Receptionist</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
                  Full voice infrastructure answering missed calls in 2 rings, triaging emergencies, and dispatching booking links instantly.
                </p>
                <div className="space-y-2 text-xs text-[#FAFAFA] mb-6">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400" /> Dedicated Telnyx Business Line</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400" /> Smart Triage SMS & AI Quoting Engine</div>
                </div>
              </div>
              <Link href="/pricing" className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm">
                Unlock Pro Voice Suite ($297/mo) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Proven Results / Metrics Band */}
      <section className="border-t border-[#2A2A2F] bg-[#121214]/60 py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-widest">Proven Results</span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2 mb-4">Real Metrics from Actual Contractor Implementations</h2>
          <p className="text-sm text-[#A1A1AA] max-w-xl mx-auto mb-14">Data verified across active plumbing, HVAC, and electrical service businesses.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2F]">
              <div className="text-4xl sm:text-5xl font-black text-cyan-400 mb-2">5x</div>
              <div className="text-sm font-bold text-white mb-1">More Google Reviews</div>
              <p className="text-xs text-[#A1A1AA]">Captured within the first 30 days of automated post-job text prompting.</p>
            </div>

            <div className="p-8 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2F]">
              <div className="text-4xl sm:text-5xl font-black text-emerald-400 mb-2">100%</div>
              <div className="text-sm font-bold text-white mb-1">Missed Calls Answered</div>
              <p className="text-xs text-[#A1A1AA]">Zero voicemail drop-offs during after-hours storm surges or weekend peaks.</p>
            </div>

            <div className="p-8 rounded-2xl bg-[#0A0A0B] border border-[#2A2A2F]">
              <div className="text-4xl sm:text-5xl font-black text-blue-400 mb-2">&lt;60s</div>
              <div className="text-sm font-bold text-white mb-1">Booking Link Delivery</div>
              <p className="text-xs text-[#A1A1AA]">Instant SMS confirmation sent to homeowners while they are still on the line.</p>
            </div>
          </div>
        </div>
      </section>

      {/* The Math: What Answering The Phone Actually Costs (Matching Reference Image) */}
      <section className="border-t border-[#2A2A2F] py-24 bg-[#0A0A0B]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-widest">The Math</span>
            <h2 className="text-3xl sm:text-5xl font-black text-white mt-2 tracking-tight">What Answering the Phone Actually Costs.</h2>
          </div>

          <div className="space-y-6">
            {/* Card 1 */}
            <div className="p-8 rounded-2xl bg-[#121214] border border-[#2A2A2F] shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-xl font-bold text-white">Full-time receptionist</h3>
                <div className="text-3xl font-black text-blue-500">$40,000+/yr</div>
              </div>
              <ul className="space-y-2.5 text-sm text-[#A1A1AA]">
                <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> 40 hours a week — off at 5pm, right when the after-hours calls start</li>
                <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Sick days, holidays, turnover</li>
                <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> One line at a time</li>
              </ul>
            </div>

            {/* Card 2 */}
            <div className="p-8 rounded-2xl bg-[#121214] border border-[#2A2A2F] shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h3 className="text-xl font-bold text-white">Answering service</h3>
                <div className="text-3xl font-black text-blue-500">$300+/mo</div>
              </div>
              <ul className="space-y-2.5 text-sm text-[#A1A1AA]">
                <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Reads a script, takes a message</li>
                <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Can't answer real questions, can't book a job</li>
                <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Your customer still waits for a callback</li>
              </ul>
            </div>

            {/* Card 3 (Highlighted Cyber Grid Box) */}
            <div className="p-8 sm:p-10 rounded-2xl bg-gradient-to-br from-[#121214] to-[#1A2333] border-2 border-blue-500/60 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <div className="text-xs font-bold text-[#60A5FA] uppercase tracking-widest mb-1">Pathu.Ai</div>
                <h3 className="text-2xl sm:text-3xl font-black text-white mb-6">A fraction of one month's missed calls</h3>
                <ul className="space-y-3 text-sm text-white mb-8">
                  <li className="flex items-center gap-3"><span className="text-cyan-400 font-bold">+</span> On every line, 24/7</li>
                  <li className="flex items-center gap-3"><span className="text-cyan-400 font-bold">+</span> Books jobs straight into your calendar</li>
                  <li className="flex items-center gap-3"><span className="text-cyan-400 font-bold">+</span> Live in days, not months</li>
                </ul>
                <a 
                  href="https://calendar.google.com/calendar/u/0/r/appointment" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-blue-900/50 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" /> Book a call with me <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bouncing Chatbot Emoji / Floating Launcher (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen && (
          <button 
            onClick={() => setIsChatOpen(true)}
            className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-2xl flex items-center justify-center transition-all animate-bounce cursor-pointer group relative border-2 border-white/20"
            title="Chat with Ruth"
          >
            <Bot className="w-7 h-7" />
            <div className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#0A0A0B]" />
          </button>
        )}

        {isChatOpen && (
          <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-5 duration-200">
            <div className="rounded-2xl bg-[#121214] border border-[#2A2A2F] shadow-2xl overflow-hidden flex flex-col h-[500px]">
              <div className="bg-[#1A1A1D] px-5 py-4 border-b border-[#2A2A2F] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Bot className="w-4 h-4 text-[#60A5FA]" /> Pathu.Ai Live Demo
                    </h3>
                    <p className="text-xs text-[#A1A1AA]">Powered by Gemini 3.1 Flash-Lite</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChatOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#2A2A2F] hover:bg-slate-700 text-[#A1A1AA] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#0A0A0B]">
                {messages.map((m, i) => (
                  <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-full bg-blue-600/20 border border-blue-600/40 flex items-center justify-center text-[#60A5FA] shrink-0">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <div className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                      m.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none' 
                        : 'bg-[#1A1A1D] text-[#FAFAFA] border border-[#2A2A2F] rounded-bl-none'
                    }`}>
                      {m.text}
                    </div>
                    {m.role === 'user' && (
                      <div className="w-7 h-7 rounded-full bg-[#2A2A2F] flex items-center justify-center text-[#FAFAFA] shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-xs text-[#A1A1AA] italic px-2">
                    <div className="w-3 h-3 rounded-full bg-blue-600 flex items-center justify-center text-[8px] font-black text-white animate-spin">P</div>
                    Ruth is typing...
                  </div>
                )}
              </div>

              <form onSubmit={sendMessage} className="p-3 bg-[#121214] border-t border-[#2A2A2F] flex gap-2">
                <input 
                  type="text" 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  placeholder="Ask about our $97 Review Bot or 24/7 Voice AI..." 
                  className="flex-1 bg-[#1A1A1D] border border-[#71717A] rounded-lg px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:outline-none focus:border-blue-600 transition-colors"
                />
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-all flex items-center justify-center shadow-sm cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Comprehensive EchelonX Style Footer Directory */}
      <footer className="border-t border-[#2A2A2F] bg-[#121214]/80 py-16">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-base">P</div>
              <span className="text-lg font-bold text-white">Pathu<span className="text-[#60A5FA]">.Ai</span></span>
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              AI-powered phone reception and review automation for modern plumbing, HVAC, and electrical home service contractors.
            </p>
          </div>

          {/* Col 2: Services & Industries */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Services & Industries</h4>
            <ul className="space-y-2 text-xs text-[#A1A1AA]">
              <li><Link href="/pricing" className="hover:text-white transition-colors">AI Review Promoter</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Voice Receptionist Bots</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Analytics Dashboards</Link></li>
              <li><span className="text-slate-500">Plumbing & Drain</span></li>
              <li><span className="text-slate-500">HVAC & Mechanical</span></li>
              <li><span className="text-slate-500">Residential Electricians</span></li>
            </ul>
          </div>

          {/* Col 3: Company */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 text-xs text-[#A1A1AA]">
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing Plans</Link></li>
              <li><a href="https://calendar.google.com/calendar/u/0/r/appointment" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Book a Call</a></li>
              <li><Link href="/login" className="hover:text-white transition-colors">Contractor Login</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Contact & Demo</h4>
            <p className="text-xs text-[#A1A1AA]">Live Test Line: <a href="tel:+13019006449" className="text-cyan-400 font-mono font-bold">(301) 900-6449</a></p>
            <a 
              href="https://calendar.google.com/calendar/u/0/r/appointment"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" /> Book Consultation
            </a>
          </div>

        </div>

        <div className="max-w-6xl mx-auto px-6 pt-8 border-t border-[#2A2A2F] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A1A1AA]">
          <p>© 2026 Pathu.Ai. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/sms-consent" className="hover:text-white transition-colors">SMS Consent</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}