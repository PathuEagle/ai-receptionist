'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Clock, CheckCircle2, ArrowLeft, DollarSign, Send } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function EstimatesDashboard() {
  const [estimates, setEstimates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEstimates() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('estimates')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) setEstimates(data);
      setLoading(false);
    }
    loadEstimates();
  }, []);

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-2">
              <Clock className="w-4 h-4" /> Closing Engine (Pro & Elite)
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">Active Estimate Follow-Ups</h1>
            <p className="text-slate-400 text-sm mt-1">Automated Day 2, 5, and 10 touchpoints working to close your pending quotes.</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all">
            <ArrowLeft className="w-4 h-4 text-cyan-400" /> Dashboard
          </Link>
        </div>

        {/* Estimates Table */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="p-6 border-b border-slate-800 font-bold text-sm text-white">Pending Quotes Pipeline</div>
          
          {loading ? (
            <div className="p-8 text-center text-slate-500 text-xs">Loading estimates...</div>
          ) : estimates.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs">No active estimates found. Quotes sent through your AI triage will appear here.</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {estimates.map((est) => (
                <div key={est.id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-900/40 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="text-white font-bold text-base">{est.homeowner_name}</span>
                      <span className="px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase rounded-full">
                        Stage: Day {est.touchpoint_stage === 0 ? '0' : est.touchpoint_stage === 1 ? '2' : est.touchpoint_stage === 2 ? '5' : '10'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{est.homeowner_phone} • Created {new Date(est.created_at).toLocaleDateString()}</p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-slate-500 block text-[10px] uppercase tracking-wider">Quote Value</span>
                      <span className="text-white font-black text-lg">${est.quote_amount}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}