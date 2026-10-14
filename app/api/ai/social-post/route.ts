import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(request: Request) {
  try {
    const { jobDescription, platform, trade, location } = await request.json();

    if (!jobDescription) {
      return NextResponse.json({ error: 'Job description is required.' }, { status: 400 });
    }

    // Generate dynamic social copy optimized for home service contractors
    const generatedCaption = `🚨 Another ${trade || 'HVAC'} project successfully completed in ${location || 'the local area'}! 
    
Here’s what we tackled: "${jobDescription}". 

Our team made sure everything was up to code, tested, and running at peak efficiency before heading out. Don't let minor repairs turn into costly home emergencies! 

📞 Call us today for reliable service and upfront pricing.`;

    const hashtags = `#${trade || 'HVAC'} #HomeServices #${trade === 'Plumbing' ? 'PlumbingRepair' : 'ACRepair'} #LocalContractor #${location ? location.replace(/\s+/g, '') : 'ContractorLife'} #HomeImprovement`;

    return NextResponse.json({ 
      success: true, 
      caption: generatedCaption, 
      hashtags: hashtags 
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}