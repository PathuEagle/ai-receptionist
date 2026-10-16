'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  PhoneCall, 
  Zap, 
  ShieldCheck, 
  Send, 
  Bot, 
  User, 
  MessageSquare, 
  X, 
  Star,
  Repeat,
  Check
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
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage,
          history: messages 
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.reply || "Thanks for reaching out! We'll be in touch soon." }]);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, { role: 'assistant', text: "Connection error. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans selection:bg-cyan-500/30 relative flex flex-col justify-between">
      {/* Navigation */}
      <nav className="border-b border-slate-800/60 bg-[#0B1120]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <span className="text-xl font-black text-white">P</span>
            </div>
            <span className="text-xl font-black text-white tracking-wide">Pathu<span className="text-cyan-400">.Ai</span></span>
          </Link>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/pricing" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
              Pricing
            </Link>
            <Link href="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
              Sign In
            </Link>
            <a 
              href="tel:+13019006449" 
              className="px-4 py-2 sm:px-5 sm:py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-cyan-900/30 flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" /> 
              <span>Test Live Voice AI</span>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative overflow-hidden pt-16 pb-20">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyan-500/10 blur-[120px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/60 border border-slate-700/80 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            Built for Plumbing, HVAC & Electrical Contractors
          </div>
          
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.08] mb-6">
            Get 5x More Google Reviews & <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Never Miss a $1,500 Call.
            </span>
          </h1>
          
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Automatically text finished jobs to capture 5-star Google reviews in 30 seconds, auto-rebook past clients every 6–12 months, and let our 24/7 AI Voice Receptionist answer your missed calls.
          </p>

          {/* Dual Value Showcase: Live Phone Demo + $97 Starter Entry */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12 text-left">
            
            {/* Card 1: The $97/mo Review & Rebook Trojan Horse */}
            <div className="p-7 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black text-amber-400 uppercase tracking-widest">
                    Starter Tier • $97/mo
                  </span>
                  <Star className="w-5 h-5 text-amber-400" />
                </div>
                <h3 className="text-xl font-black text-white mb-2">
                  AI Google Review & 6–12 Mo Rebooking Bot
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Outrank competitors with 100+ reviews. Texts customers right after a job wraps up for a 30-second Google review, then automatically texts them 6–12 months later to book repeat work.
                </p>
                <div className="space-y-2 text-xs text-slate-300 mb-6">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 1-Click CSV Import for Past Customer Lists</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 1 Extra Job Pays For Your Entire Year</div>
                </div>
              </div>
              <Link
                href="/pricing"
                className="w-full py-3.5 px-5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                Start 14-Day Free Trial ($97/mo) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 2: The 24/7 Live Voice AI Demo */}
            <div className="p-7 rounded-3xl bg-slate-900/90 border-2 border-cyan-500/50 flex flex-col justify-between shadow-[0_0_40px_rgba(34,211,238,0.12)]">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black text-cyan-400 uppercase tracking-widest">
                    Pro Suite • Live Phone Test
                  </span>
                  <PhoneCall className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="text-xl font-black text-white mb-2">
                  Test Our 24/7 AI Voice Receptionist
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">
                  Tap below to call our live AI receptionist right from your phone. Pretend your basement is flooding and watch how Ruth qualifies the emergency and texts your phone a Cal.com booking link.
                </p>
              </div>
              <div>
                <a 
                  href="tel:+13019006449"
                  className="w-full py-3.5 px-5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-sm rounded-xl shadow-lg shadow-cyan-900/40 flex items-center justify-center gap-2 transition-all"
                >
                  <PhoneCall className="w-4 h-4 animate-pulse" /> Call Demo: (301) 900-6449
                </a>
              </div>
            </div>

          </div>

          <div className="flex items-center justify-center gap-4">
            <button 
              onClick={() => setIsChatOpen(true)}
              className="px-6 py-3 bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 font-bold rounded-xl transition-all flex items-center gap-2 text-sm cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-cyan-400" /> 
              Questions? Chat with Pathu AI
            </button>
          </div>
        </div>
      </main>

      {/* Feature Grid */}
      <section className="border-t border-slate-800/60 bg-slate-900/30 py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-800/30 border border-slate-800">
            <Star className="w-8 h-8 text-amber-400 mb-5" />
            <h3 className="text-lg font-bold text-white mb-2">30-Second Review Promoter</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Automatically texts customers right after the job is done, thanking them and asking for a quick 30-second Google review so you dominate local search.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-800/30 border border-slate-800">
            <Repeat className="w-8 h-8 text-emerald-400 mb-5" />
            <h3 className="text-lg font-bold text-white mb-2">6–12 Month Client Rebooking</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Never let past customers forget your name. Automatically texts past clients every 6 or 12 months to schedule seasonal tune-ups and repeat jobs.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-800/30 border border-slate-800">
            <PhoneCall className="w-8 h-8 text-cyan-400 mb-5" />
            <h3 className="text-lg font-bold text-white mb-2">24/7 AI Voice Receptionist</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Answers after-hours and overflow calls in 2 rings, triages emergencies, and texts callers your Cal.com scheduling link while you're on the job.
            </p>
          </div>
        </div>
      </section>

      {/* Expandable Chat Widget */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-md animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col h-[500px]">
            <div className="bg-slate-800 px-5 py-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Bot className="w-4 h-4 text-cyan-400" /> Pathu.Ai Live Demo
                  </h3>
                  <p className="text-xs text-slate-400">Powered by Gemini 3.1 Flash-Lite</p>
                </div>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/60">
              {messages.map((m, i) => (
                <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {m.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    m.role === 'user' 
                      ? 'bg-cyan-600 text-white rounded-br-none' 
                      : 'bg-slate-800 text-slate-200 border border-slate-700/50 rounded-bl-none'
                  }`}>
                    {m.text}
                  </div>
                  {m.role === 'user' && (
                    <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-400 italic px-2">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                  Ruth is typing...
                </div>
              )}
            </div>

            <form onSubmit={sendMessage} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
              <input 
                type="text" 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                placeholder="Ask about our $97 Review Bot or 24/7 Voice AI..." 
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <button 
                type="submit" 
                disabled={loading}
                className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl transition-all flex items-center justify-center shadow-lg shadow-cyan-900/30"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>© 2026 Pathu.Ai. Built for home service contractors.</p>
      </footer>
    </div>
  );
}