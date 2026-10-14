'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { ShieldCheck, Loader2 } from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // No session found? Kick them out.
        router.push('/login');
      } else {
        // Valid session? Open the doors.
        setIsAuthorized(true);
      }
    };

    checkAuth();
  }, [router]);

  // The loading screen while the Bouncer checks their ID
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#0B1120] flex flex-col items-center justify-center">
        <ShieldCheck className="w-12 h-12 text-cyan-500 mb-6 animate-pulse shadow-[0_0_30px_rgba(34,211,238,0.4)] rounded-full" />
        <Loader2 className="w-6 h-6 text-slate-400 animate-spin mb-4" />
        <h2 className="text-xl font-black text-white tracking-widest uppercase">Verifying Clearance</h2>
        <p className="text-slate-500 text-sm mt-2">Securing your Command Center...</p>
      </div>
    );
  }

  // If authorized, render the actual dashboard
  return <>{children}</>;
}