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
  ShieldCheck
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
    <div className="min-h-screen bg-[#0A0A0B] text-[#FAFAFA] font-sans selection:bg-blue-600/30 relative flex flex-col justify-between">
      {/* Navigation */}
      <nav className="border-b border-[#2A2A2F] bg-[#0A0A0B]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-black text-white text-xl">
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

      {/* Hero Section */}
      <main className="relative overflow-hidden py-20 md:py-28">
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121214] border border-[#2A2A2F] text-[#60A5FA] text-xs font-semibold uppercase tracking-wider mb-6">
            Built for Plumbing, HVAC & Electrical Contractors
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.1] mb-6 text-white">
            Get 5x More Google Reviews & <br className="hidden sm:block" />
            <span className="text-white">
              Never Miss a $1,500 Call.
            </span>
          </h1>
          
          <p className="text-base sm:text-lg text-[#A1A1AA] max-w-2xl mx-auto mb-10 leading-relaxed">
            Automatically text finished jobs to capture 5-star Google reviews in 30 seconds, auto-rebook past clients every 6–12 months, and let our 24/7 AI Voice Receptionist answer your missed calls.
          </p>

          {/* Dual Value Showcase */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-12 text-left">
            
            {/* Card 1: Review & Rebook Bot */}
            <div className="p-7 rounded-2xl bg-[#121214] border border-[#2A2A2F] flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Starter Tier • $97/mo
                  </span>
                  <Star className="w-5 h-5 text-amber-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  AI Google Review & 6–12 Mo Rebooking Bot
                </h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4">
                  Outrank competitors with 100+ reviews. Texts customers right after a job wraps up for a 30-second Google review, then automatically texts them 6–12 months later to book repeat work.
                </p>
                <div className="space-y-2 text-xs text-[#FAFAFA] mb-6">
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 1-Click CSV Import for Past Customer Lists</div>
                  <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 1 Extra Job Pays For Your Entire Year</div>
                </div>
              </div>
              <Link
                href="/pricing"
                className="w-full py-3 px-5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                Start 14-Day Free Trial ($97/mo) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 2: 24/7 Live Voice AI Demo */}
            <div className="p-7 rounded-2xl bg-[#121214] border border-blue-600/50 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-[#60A5FA] uppercase tracking-wider">
                    Pro Suite • Live Phone Test
                  </span>
                  <PhoneCall className="w-5 h-5 text-blue-500" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Test Our 24/7 AI Voice Receptionist
                </h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed mb-6">
                  Tap below to call our live AI receptionist right from your phone. Pretend your basement is flooding and watch how Ruth qualifies the emergency and texts your phone a Cal.com booking link.
                </p>
              </div>
              <div>
                <a 
                  href="tel:+13019006449"
                  className="w-full py-3 px-5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                >
                  <PhoneCall className="w-4 h-4" /> Call Demo: (301) 900-6449
                </a>
              </div>
            </div>

          </div>

          <div className="flex items-center justify-center gap-4">
            <button 
              onClick={() => setIsChatOpen(true)}
              className="px-6 py-3 bg-[#1A1A1D] hover:bg-[#2A2A2F] text-[#FAFAFA] border border-[#2A2A2F] font-semibold rounded-lg transition-all flex items-center gap-2 text-sm cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#60A5FA]" /> 
              Questions? Chat with Pathu AI
            </button>
          </div>
        </div>
      </main>

      {/* Feature Grid */}
      <section className="border-t border-[#2A2A2F] bg-[#121214]/40 py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-[#121214] border border-[#2A2A2F]">
            <Star className="w-7 h-7 text-amber-400 mb-5" />
            <h3 className="text-lg font-bold text-white mb-2">30-Second Review Promoter</h3>
            <p className="text-[#A1A1AA] text-sm leading-relaxed">
              Automatically texts customers right after the job is done, thanking them and asking for a quick 30-second Google review so you dominate local search.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#121214] border border-[#2A2A2F]">
            <Repeat className="w-7 h-7 text-emerald-400 mb-5" />
            <h3 className="text-lg font-bold text-white mb-2">6–12 Month Client Rebooking</h3>
            <p className="text-[#A1A1AA] text-sm leading-relaxed">
              Never let past customers forget your name. Automatically texts past clients every 6 or 12 months to schedule seasonal tune-ups and repeat jobs.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-[#121214] border border-[#2A2A2F]">
            <PhoneCall className="w-7 h-7 text-blue-500 mb-5" />
            <h3 className="text-lg font-bold text-white mb-2">24/7 AI Voice Receptionist</h3>
            <p className="text-[#A1A1AA] text-sm leading-relaxed">
              Answers after-hours and overflow calls in 2 rings, triages emergencies, and texts callers your Cal.com scheduling link while you're on the job.
            </p>
          </div>
        </div>
      </section>

      {/* Expandable Chat Widget */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-md">
          <div className="rounded-2xl bg-[#121214] border border-[#2A2A2F] shadow-2xl overflow-hidden flex flex-col h-[500px]">
            <div className="bg-[#1A1A1D] px-5 py-4 border-b border-[#2A2A2F] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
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
                  <div className="w-2 h-2 rounded-full bg-[#60A5FA] animate-bounce" />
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

      {/* Footer */}
      <footer className="border-t border-[#2A2A2F] py-8 text-center text-xs text-[#A1A1AA]">
        <p>© 2026 Pathu.Ai. Built for home service contractors.</p>
      </footer>
    </div>
  );
}