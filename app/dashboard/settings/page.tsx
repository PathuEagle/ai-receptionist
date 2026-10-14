'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Save, Bot, Building2, Wrench, DollarSign, AlertCircle, CheckCircle, Loader2, ArrowLeft, Settings as SettingsIcon, LogOut, MapPin, Plus, Trash2, Webhook, Key } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function SettingsPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    companyName: '',
    aiName: 'Dispatch Bot',
    trade: 'HVAC',
    baseFee: '89',
    emergencyTone: 'urgent',
    locations: [] as string[],
    webhookUrl: '',
    webhookSecret: ''
  });

  const [tier, setTier] = useState<string>('free');
  const [status, setStatus] = useState<'idle' | 'loading' | 'saving' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [newLocation, setNewLocation] = useState('');

  // Fetch saved settings and subscription tier on load
  useEffect(() => {
    async function fetchSettings() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('company_settings')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (data) {
          setTier(data.subscription_tier || 'free');
          setFormData({
            companyName: data.company_name || '',
            aiName: data.ai_name || 'Dispatch Bot',
            trade: data.trade_specialty || 'HVAC',
            baseFee: data.base_dispatch_fee ? data.base_dispatch_fee.toString() : '89',
            emergencyTone: data.emergency_tone || 'urgent',
            locations: Array.isArray(data.locations) ? data.locations : (data.locations ? JSON.parse(data.locations) : []),
            webhookUrl: data.webhook_url || '',
            webhookSecret: data.webhook_secret || ''
          });
        }
      } catch (err: any) {
        console.error("Error fetching settings:", err.message);
      } finally {
        setStatus('idle');
      }
    }
    fetchSettings();
  }, []);

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.trim()) return;
    if (formData.locations.length >= 3) {
      alert("Your Elite plan limit allows up to 3 branch locations.");
      return;
    }
    setFormData({
      ...formData,
      locations: [...formData.locations, newLocation.trim()]
    });
    setNewLocation('');
  };

  const handleRemoveLocation = (indexToRemove: number) => {
    setFormData({
      ...formData,
      locations: formData.locations.filter((_, idx) => idx !== indexToRemove)
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('saving');
    setErrorMessage('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be logged in to save settings.');

      const { error } = await supabase
        .from('company_settings')
        .upsert({
          user_id: user.id,
          company_name: formData.companyName,
          ai_name: formData.aiName,
          trade_specialty: formData.trade,
          base_dispatch_fee: parseFloat(formData.baseFee),
          emergency_tone: formData.emergencyTone,
          locations: formData.locations,
          webhook_url: formData.webhookUrl,
          webhook_secret: formData.webhookSecret,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      setStatus('success');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err: any) {
      console.error("Settings save error:", err);
      setStatus('error');
      setErrorMessage(err.message || "Failed to save settings.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Navigation & Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2.5 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-2">
              <SettingsIcon className="w-4 h-4" /> System Configuration
              <span className="ml-2 px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] uppercase font-bold rounded-full">
                {tier} tier
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">AI & Account Settings</h1>
            <p className="text-slate-400 text-sm mt-1">Configure how your AI receptionist interacts with your customers.</p>
          </div>

          <div className="flex items-center gap-3">
            <Link 
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all shadow-sm"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" /> Dashboard
            </Link>

            <button 
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 text-xs font-bold transition-all shadow-sm"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Company Profile Section */}
          <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-cyan-500" /> Business Identity
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Company Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.companyName}
                  onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  placeholder="Apex Plumbing & Heating"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trade Specialty</label>
                <div className="relative">
                  <Wrench className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  <select 
                    value={formData.trade}
                    onChange={(e) => setFormData({...formData, trade: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors appearance-none"
                  >
                    <option value="HVAC">HVAC & AC Repair</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="General">General Contracting</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* AI Personality Section */}
          <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Bot className="w-5 h-5 text-emerald-500" /> AI Personality Matrix
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">AI Receptionist Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.aiName}
                  onChange={(e) => setFormData({...formData, aiName: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="Sarah"
                />
                <p className="text-[11px] text-slate-500 mt-2">The name the AI will use to introduce itself in text messages.</p>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Emergency Tone</label>
                <select 
                  value={formData.emergencyTone}
                  onChange={(e) => setFormData({...formData, emergencyTone: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-colors appearance-none"
                >
                  <option value="urgent">Urgent & Direct (Faster dispatch)</option>
                  <option value="empathetic">Empathetic & Calming (Soothing)</option>
                  <option value="professional">Strictly Professional (Corporate)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pricing & Operations Section */}
          <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-amber-500" /> Quoting Rules
            </h2>
            
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Base Dispatch / Diagnostic Fee ($)</label>
              <input 
                type="number" 
                required
                value={formData.baseFee}
                onChange={(e) => setFormData({...formData, baseFee: e.target.value})}
                className="w-full md:w-1/2 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-colors"
                placeholder="89"
              />
              <p className="text-[11px] text-slate-500 mt-2">The AI will quote this baseline fee for arriving at the property before labor/parts.</p>
            </div>
          </div>

          {/* Elite Tier: Multi-Location Dispatch Hub */}
          {tier === 'elite' && (
            <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-cyan-400" /> Multi-Location Dispatch Hub
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Manage your active branch locations ({formData.locations.length} of 3 slots used).</p>
                </div>
                <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider rounded-full">
                  Elite Feature
                </span>
              </div>

              <div className="flex gap-3">
                <div className="relative flex-1">
                  <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="e.g., North Branch - 123 Industrial Pkwy" 
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:border-cyan-500 outline-none transition-all"
                  />
                </div>
                <button 
                  type="button"
                  onClick={handleAddLocation}
                  disabled={formData.locations.length >= 3}
                  className="px-5 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-cyan-900/30 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Branch
                </button>
              </div>

              <div className="space-y-3">
                {formData.locations.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-slate-800 rounded-2xl bg-slate-950/50 text-slate-500 text-xs">
                    No branch locations added yet. Add your first service area above.
                  </div>
                ) : (
                  formData.locations.map((loc, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-slate-950 border border-slate-800 px-5 py-3 rounded-xl">
                      <div className="flex items-center gap-3 text-sm text-slate-200">
                        <MapPin className="w-4 h-4 text-cyan-400" />
                        <span>{loc}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => handleRemoveLocation(idx)}
                        className="p-1.5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                        title="Remove Location"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Elite Tier: Custom CRM Webhook Integration */}
          {tier === 'elite' && (
            <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Webhook className="w-5 h-5 text-cyan-400" /> Custom CRM Webhook Integration
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Broadcast incoming lead payloads instantly to Zapier, Make, or your CRM.</p>
                </div>
                <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider rounded-full">
                  Elite Feature
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Webhook Endpoint URL</label>
                  <input 
                    type="url" 
                    placeholder="https://hooks.zapier.com/hooks/catch/..." 
                    value={formData.webhookUrl}
                    onChange={(e) => setFormData({...formData, webhookUrl: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-cyan-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Secret Verification Token (Optional)</label>
                  <div className="relative">
                    <Key className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                    <input 
                      type="password" 
                      placeholder="whsec_XXXXXXXXXXXXXXXXXXXXXXXX" 
                      value={formData.webhookSecret}
                      onChange={(e) => setFormData({...formData, webhookSecret: e.target.value})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:border-cyan-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Status Messages */}
          {status === 'error' && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-sm text-rose-300">{errorMessage}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-sm text-emerald-300">Settings saved successfully and persistent across sessions!</p>
            </div>
          )}

          <div className="pt-4 flex justify-end">
            <button 
              type="submit" 
              disabled={status === 'saving'}
              className="px-8 py-3.5 rounded-xl font-bold transition-all flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 shadow-lg shadow-cyan-900/30 cursor-pointer"
            >
              {status === 'saving' ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
              ) : (
                <><Save className="w-5 h-5" /> Save Configuration</>
              )}
            </button>
          </div>

        </form>

        {/* Platform Support Card */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-6 shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest mb-2">Need Help With Your Platform?</h3>
          <p className="text-xs text-slate-400 mb-4">
            As the platform administrator, you can contact Pavan directly for any technical setup, billing questions, or account configurations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 text-xs font-mono">
            <div className="bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase tracking-wider mb-1">Direct Support Email</span>
              <a href="mailto:pbengeri@gmail.com" className="text-cyan-400 hover:underline">pbengeri@gmail.com</a>
            </div>
            <div className="bg-slate-950 border border-slate-800 px-4 py-3 rounded-xl text-slate-300">
              <span className="text-slate-500 block text-[10px] uppercase tracking-wider mb-1">Direct Support Phone</span>
              <a href="tel:+12404255554" className="text-cyan-400 hover:underline">+1 (240) 425-5554</a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}