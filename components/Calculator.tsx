'use client';
import { useState } from 'react';

export default function Calculator({ trade }: { trade?: string }) {
  const [missedCalls, setMissedCalls] = useState(5);
  const [jobValue, setJobValue] = useState('');
  const bookRate = 0.30; // 30% assumption

  const lostPerMonth = missedCalls * 4 * (Number(jobValue) || 0) * bookRate;
  const lostPerYear = lostPerMonth * 12;

  return (
    <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 text-left max-w-lg mx-auto">
      <div className="mb-6">
        <label className="block text-gray-400 mb-2">Missed calls per week: {missedCalls}</label>
        <input type="range" min="1" max="30" value={missedCalls} onChange={(e) => setMissedCalls(Number(e.target.value))} className="w-full" />
      </div>
      <div className="mb-6">
        <label className="block text-gray-400 mb-2">Average job value ($)</label>
        <input type="number" placeholder={trade === 'hvac' ? 'e.g. 500 for repair' : 'e.g. 350'} value={jobValue} onChange={(e) => setJobValue(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded p-3 text-white" />
      </div>
      <div className="mt-8 border-t border-gray-800 pt-6">
        <p className="text-gray-400 text-sm mb-2">Estimated lost revenue (assuming 30% would book):</p>
        <div className="text-4xl font-bold text-blue-500">${lostPerMonth.toLocaleString()} <span className="text-xl text-gray-500 font-normal">/mo</span></div>
        <div className="text-2xl font-bold text-gray-300 mt-2">${lostPerYear.toLocaleString()} <span className="text-lg text-gray-500 font-normal">/yr</span></div>
      </div>
    </div>
  );
}