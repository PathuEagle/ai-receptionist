'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, PhoneCall, Zap, ShieldCheck, Send, Bot, User, MessageSquare, X } from 'lucide-react';

export default function LandingPage() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', text: "Hi there! I'm Pathu, your AI receptionist. Try asking about a home service project or reporting an issue!" }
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
          history: messages // Passes prior conversation history to backend so AI remembers context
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
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans selection:bg-cyan-500/30 relative">
      {/* Navigation */}
      <nav className="border-b border-slate-800/60 bg-[#0B1120]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <span className="text-xl font-black text-white">P</span>
            </div>
            <span className="text-xl font-black text-white tracking-wide">Pathu.Ai</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/pricing" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">Pricing</Link>
            <Link href="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">Sign In</Link>
            <Link href="/login" className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-cyan-900/20">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative overflow-hidden pt-24 pb-32">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyan-500/10 blur-[120px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            The Future of Home Services
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight leading-tight mb-8">
            Never miss another <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">high-ticket dispatch.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Pathu.Ai gives your business a 24/7 virtual front desk. Custom-name your AI, and let it answer calls, triage emergencies, and book your calendar while your team is on the job.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login" className="w-full sm:w-auto px-8 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-2xl transition-all shadow-[0_0_30px_rgba(251,191,36,0.3)] flex items-center justify-center gap-2 text-lg">
              Start 14-Day Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <button 
              onClick={() => setIsChatOpen(true)}
              className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-lg"
            >
              <MessageSquare className="w-5 h-5 text-cyan-400" /> Try Interactive Demo
            </button>
          </div>
        </div>
      </main>

      {/* Feature Grid */}
      <section className="border-t border-slate-800/60 bg-slate-900/30 py-24">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-800/40 border border-slate-700/50">
            <PhoneCall className="w-8 h-8 text-cyan-400 mb-6" />
            <h3 className="text-xl font-bold text-white mb-3">Live Voice Triage</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Human-like AI answers the phone on the first ring, categorizes the urgency, and captures the lead details automatically.</p>
          </div>
          <div className="p-8 rounded-3xl bg-slate-800/40 border border-slate-700/50">
            <Zap className="w-8 h-8 text-amber-400 mb-6" />
            <h3 className="text-xl font-bold text-white mb-3">Speed-to-Lead SMS</h3>
            <p className="text-slate-400 text-sm leading-relaxed">If a customer drops the call, your custom AI instantly texts them to capture the job before they call your competitor.</p>
          </div>
          <div className="p-8 rounded-3xl bg-slate-800/40 border border-slate-700/50">
            <ShieldCheck className="w-8 h-8 text-emerald-400 mb-6" />
            <h3 className="text-xl font-bold text-white mb-3">Auto-Quoting Engine</h3>
            <p className="text-slate-400 text-sm leading-relaxed">Generates preliminary, itemized estimates for standard jobs using your custom pricebook data.</p>
          </div>
        </div>
      </section>

      {/* Expandable Chat Widget Modal / Drawer */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-md animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col h-[500px]">
            
            {/* Header */}
            <div className="bg-slate-800 px-5 py-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Bot className="w-4 h-4 text-cyan-400" /> Pathu.Ai Live Demo
                  </h3>
                  <p className="text-xs text-slate-400">Instant AI Receptionist Response</p>
                </div>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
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
                  Pathu is analyzing request...
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={sendMessage} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
              <input 
                type="text" 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                placeholder="Type an inquiry (e.g. water leak)..." 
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
    </div>
  );
}