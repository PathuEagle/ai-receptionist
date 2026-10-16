'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { Lock, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import Link from 'next/link';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setStatus('success');
        alert('Check your email to verify your account!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        
        setStatus('success');
        router.push('/dashboard');
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setStatus('error');
      setErrorMessage(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#060B14] text-white flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans">
      {/* EchelonX Vertical Light Beam & Cyber Grid */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[3px] h-[420px] bg-gradient-to-b from-[#00D2FF] via-[#00D2FF]/40 to-transparent blur-[2px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-[#00D2FF]/15 blur-[130px] pointer-events-none rounded-full" />
      <div 
        className="absolute bottom-0 inset-x-0 h-[220px] opacity-30 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(0, 210, 255, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 70, 239, 0.2) 1px, transparent 1px)`,
          backgroundSize: '48px 24px',
          transform: 'perspective(400px) rotateX(65deg)',
        }}
      />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3 group mb-6 cursor-pointer">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-[#00D2FF] flex items-center justify-center shadow-[0_0_20px_rgba(0,210,255,0.4)]">
              <span className="text-xl font-black text-white">P</span>
            </div>
            <span className="text-2xl font-black text-white tracking-tight">
              Pathu <span className="text-[#00D2FF]">AI</span>
            </span>
          </Link>

          <div className="block">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#00D2FF]/15 border border-[#00D2FF]/40 text-[#00D2FF] text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Contractor Portal
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {isSignUp ? (
              <>Create Your <span className="text-[#00D2FF]">Account</span></>
            ) : (
              <>Welcome <span className="text-[#00D2FF]">Back</span></>
            )}
          </h1>
          <p className="text-slate-400 mt-2 text-sm">
            {isSignUp ? 'Start your 14-day free trial in 60 seconds.' : 'Enter your credentials to access the Command Center.'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="bg-[#0E1726]/95 border border-[#1E293B] rounded-2xl p-8 backdrop-blur-md shadow-[0_0_50px_rgba(0,0,0,0.6)]">
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg pl-12 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#060B14] border border-[#1E293B] rounded-lg pl-12 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#00D2FF] transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          {status === 'error' && (
            <div role="alert" className="mt-6 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-xs text-rose-300">{errorMessage}</p>
            </div>
          )}

          <button 
            type="submit" 
            disabled={status === 'loading'}
            className="mt-8 w-full py-3.5 rounded-lg font-black text-sm transition-all flex items-center justify-center gap-2 bg-[#00D2FF] hover:bg-[#38E0FF] text-slate-950 disabled:opacity-50 shadow-[0_0_25px_rgba(0,210,255,0.3)] cursor-pointer"
          >
            {status === 'loading' ? (
              <>
                <div className="w-4 h-4 rounded bg-blue-600 flex items-center justify-center text-[10px] font-black text-white animate-spin">P</div>
                Authenticating...
              </>
            ) : (
              <>
                {isSignUp ? 'Start Free Trial' : 'Sign In'} <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMessage('');
            }}
            className="text-sm text-slate-400 hover:text-[#00D2FF] transition-colors cursor-pointer"
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}