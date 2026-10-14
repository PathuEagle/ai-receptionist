'use client';

import { useState } from 'react';
import { CheckCircle, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    issue: '',
    isEmergency: false
  });
  
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clean and validate US phone format (must be 10 digits minimum)
    const cleanedPhone = formData.phone.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit phone number.");
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');
    // ... rest of your code

    try {
      // Insert the new lead into your Supabase database
      const { error } = await supabase
        .from('leads')
        .insert([
          {
            caller_name: formData.name,
            caller_phone: formData.phone,
            issue: formData.issue, // <-- Change this line to match your Supabase column name
            urgency: formData.isEmergency ? 'emergency' : 'standard',
            status: 'new'
          }
        ]);

      if (error) throw error;

      setStatus('success');
      // Reset form after successful submission
      setFormData({ name: '', phone: '', issue: '', isEmergency: false });
      
      // Reset success message after 5 seconds
      setTimeout(() => setStatus('idle'), 5000);

    } catch (err: any) {
      console.error("Submission error:", err);
      setStatus('error');
      setErrorMessage(err.message || "Failed to submit request.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans p-6 md:p-12 relative flex items-center justify-center">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 blur-[100px] pointer-events-none rounded-full" />
      
      <div className="max-w-xl w-full relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black text-white tracking-tight mb-4">Request Service</h1>
          <p className="text-slate-400">Fill out the details below and our dispatch team (or our AI) will get back to you instantly.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          
          <div className="space-y-6">
            {/* Name Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Full Name</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="John Doe"
              />
            </div>

            {/* Phone Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Phone Number</label>
              <input 
                required
                type="tel" 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="(555) 123-4567"
              />
            </div>

            {/* Issue Input */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">What is the issue?</label>
              <textarea 
                required
                rows={4}
                value={formData.issue}
                onChange={(e) => setFormData({...formData, issue: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                placeholder="My AC stopped blowing cold air this morning..."
              />
            </div>

            {/* Emergency Toggle */}
            <div className="pt-2 border-t border-slate-800/80">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                  <input 
                    type="checkbox" 
                    checked={formData.isEmergency}
                    onChange={(e) => setFormData({...formData, isEmergency: e.target.checked})}
                    className="peer sr-only" 
                  />
                  <div className="w-6 h-6 border-2 border-slate-700 rounded-md peer-checked:bg-rose-500 peer-checked:border-rose-500 transition-all flex items-center justify-center">
                    <CheckCircle className={`w-4 h-4 text-white transition-opacity ${formData.isEmergency ? 'opacity-100' : 'opacity-0'}`} />
                  </div>
                </div>
                <div>
                  <span className="text-sm font-bold text-white block">This is an emergency</span>
                  <span className="text-xs text-slate-400">Active leaks, electrical hazards, or no heat in winter.</span>
                </div>
              </label>
            </div>
          </div>

          {/* Status Messages */}
          {status === 'error' && (
            <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-sm text-rose-300">{errorMessage}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-300">Request submitted successfully! We will contact you shortly.</p>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={status === 'submitting' || status === 'success'}
            className="mt-8 w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-900/20"
          >
            {status === 'submitting' ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Sending...</>
            ) : status === 'success' ? (
              <><CheckCircle className="w-5 h-5" /> Sent Successfully</>
            ) : (
              <>Submit Request <ArrowRight className="w-5 h-5" /></>
            )}
          </button>
          
        </form>
        
        <div className="mt-6 text-center">
           <Link href="/dashboard" className="text-sm text-cyan-500 hover:text-cyan-400 font-medium">
             ← Go to Dashboard (Admin)
           </Link>
        </div>
      </div>
    </div>
  );
}