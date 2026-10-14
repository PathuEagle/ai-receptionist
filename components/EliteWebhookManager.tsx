'use client';

import React, { useState } from 'react';
import { Webhook, Send, CheckCircle2, AlertCircle, Loader2, Key } from 'lucide-react';

export default function EliteWebhookManager({ 
  initialWebhookUrl = '', 
  initialSecret = '' 
}: { 
  initialWebhookUrl?: string; 
  initialSecret?: string; 
}) {
  const [webhookUrl, setWebhookUrl] = useState(initialWebhookUrl);
  const [secretKey, setSecretKey] = useState(initialSecret);
  const [status, setStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('saving');
    setErrorMessage('');

    try {
      const res = await fetch('/api/settings/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl, secretKey })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save webhook settings.');

      setStatus('success');
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message);
    }
  };

  const handleTestWebhook = async () => {
    if (!webhookUrl) {
      alert("Please enter a valid webhook URL to test.");
      return;
    }

    setTestStatus('testing');
    try {
      const res = await fetch('/api/webhooks/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl, secretKey })
      });

      if (!res.ok) throw new Error('Webhook test ping failed.');
      setTestStatus('success');
      setTimeout(() => setTestStatus('idle'), 3000);
    } catch (err: any) {
      setTestStatus('error');
    }
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Webhook className="w-5 h-5 text-cyan-400" /> Custom CRM Webhook Integration
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Broadcast incoming lead payloads instantly to Zapier, Make, or your proprietary contractor CRM.
          </p>
        </div>
        <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider rounded-full">
          Elite Feature
        </span>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Target Webhook Endpoint URL</label>
          <input 
            type="url" 
            placeholder="https://hooks.zapier.com/hooks/catch/..." 
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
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
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:border-cyan-500 outline-none transition-all"
            />
          </div>
        </div>

        {status === 'error' && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center gap-2 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" /> {errorMessage}
          </div>
        )}

        {status === 'success' && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Webhook configuration successfully saved!
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button 
            type="button"
            onClick={handleTestWebhook}
            disabled={testStatus === 'testing' || !webhookUrl}
            className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 disabled:opacity-50 text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer"
          >
            {testStatus === 'testing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-cyan-400" />}
            {testStatus === 'success' ? 'Ping Successful!' : testStatus === 'error' ? 'Ping Failed' : 'Send Test Ping'}
          </button>

          <button 
            type="submit" 
            disabled={status === 'saving'}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-cyan-900/30 cursor-pointer"
          >
            {status === 'saving' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Webhook Config'}
          </button>
        </div>
      </form>
    </div>
  );
}