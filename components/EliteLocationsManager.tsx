'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Building } from 'lucide-react';

export default function EliteLocationsManager({ 
  initialLocations = [], 
  maxLocations = 3 
}: { 
  initialLocations?: string[]; 
  maxLocations?: number; 
}) {
  const [locations, setLocations] = useState<string[]>(initialLocations);
  const [newLocation, setNewLocation] = useState('');

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation.trim()) return;
    if (locations.length >= maxLocations) {
      alert(`Your current Elite plan limit allows up to ${maxLocations} locations.`);
      return;
    }
    setLocations([...locations, newLocation.trim()]);
    setNewLocation('');
  };

  const handleRemoveLocation = (indexToRemove: number) => {
    setLocations(locations.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-cyan-400" /> Multi-Location Dispatch Hub
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Manage your active branch locations ({locations.length} of {maxLocations} slots used).
          </p>
        </div>
        <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider rounded-full">
          Elite Command Center
        </span>
      </div>

      <form onSubmit={handleAddLocation} className="flex gap-3">
        <div className="relative flex-1">
          <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="e.g., North Branch - 123 Industrial Pkwy" 
            value={newLocation}
            onChange={(e) => setNewLocation(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:border-cyan-500 outline-none transition-all"
          />
        </div>
        <button 
          type="submit" 
          disabled={locations.length >= maxLocations}
          className="px-5 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-cyan-900/30 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Branch
        </button>
      </form>

      <div className="space-y-3">
        {locations.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-800 rounded-2xl bg-slate-900/50 text-slate-500 text-sm">
            No branch locations added yet. Add your first service area above.
          </div>
        ) : (
          locations.map((loc, idx) => (
            <div key={idx} className="flex items-center justify-between bg-slate-900 border border-slate-800 px-5 py-3.5 rounded-xl">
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
  );
}