import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

// Initialize using the modern Google Gen AI SDK to fully support gemini-3.1-flash-lite
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function POST(req: Request) {
  try {
    const { action, payload } = await req.json();
    const currentAction = action || 'missed_call_sms';

    switch (currentAction) {
      case 'missed_call_sms': {
        const { callerName, issue, businessName, aiName } = payload || {};
        const company = businessName || 'Pathu.Ai';
        const botName = aiName || 'Ruth';
        
        const prompt = `
          You are ${botName}, the virtual receptionist for ${company}.
          A customer named ${callerName || 'a customer'} just missed our call. Their issue/voicemail is: "${issue || 'General inquiry'}".
          
          TASK 1: Determine what language the customer is using.
          TASK 2: Draft a concise, warm text message (under 250 characters) IN THE CUSTOMER'S NATIVE LANGUAGE. Acknowledge their issue, let them know dispatch is reviewing it, and ask if they prefer to book a time or get a quick quote.
          TASK 3: Determine the sentiment/urgency. Is this an EMERGENCY (e.g., active leak, fire, no heat in winter), HOSTILE (angry/swearing), or STANDARD?

          Respond EXACTLY in valid JSON format with no markdown code block formatting around it (do not use triple backticks). Structure:
          {
            "detectedLanguage": "The language detected",
            "urgencyTag": "EMERGENCY or HOSTILE or STANDARD",
            "translatedSummaryForDispatcher": "A 1-sentence summary of their issue in English so our dispatcher understands.",
            "smsDraft": "The actual text message to send to the customer in their native language"
          }
        `;
        
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
        });

        const rawText = response.text || '';
        const cleanJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsedResult = JSON.parse(cleanJson);
        
        return NextResponse.json({ result: parsedResult });
      }

      case 'chat': {
        const { message } = payload || {};
        const chatPrompt = `You are Pathu.Ai, an AI assistant for a SaaS platform providing an AI voice receptionist and review/rebooking bot for home service contractors (plumbing, HVAC, etc.). Answer this user question helpfully and concisely: "${message}"`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: chatPrompt,
        });

        return NextResponse.json({ result: response.text?.trim() || '' });
      }

      case 'social_post': {
        const { jobDescription, trade, businessName } = payload || {};
        const company = businessName || 'our company';

        const prompt = `
          You are an expert social media manager for ${company}, a local ${trade || 'home service'} business.
          The technicians just finished a job with these notes: "${jobDescription || 'Standard maintenance'}".
          
          Write an engaging, SEO-optimized "Before & After" style caption for Instagram and Facebook. 
          Highlight the problem, how our expert team solved it quickly, and include a call-to-action to book us.
          Include 5-7 highly relevant hashtags. Use appropriate emojis. Do not use placeholder brackets.
        `;

        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
        });

        return NextResponse.json({ result: response.text?.trim() || '' });
      }

      case 'reply_review': {
        const { rating, reviewText, customerName, businessName, aiName } = payload || {};
        const prompt = `You are ${aiName || 'the assistant'} at ${businessName || 'our team'}. Write a professional response to this customer review. Customer: ${customerName || 'Customer'}. Rating: ${rating || '5'}/5. Review: "${reviewText || 'Great service!'}". If 4-5 stars, thank them. If 1-3 stars, apologize professionally and ask them to call the office. 3 sentences max.`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
        });

        return NextResponse.json({ result: response.text?.trim() || '' });
      }

      case 'generate_quote': {
        const { description, trade, urgency } = payload || {};
        const isEmergency = urgency === 'emergency' || urgency === 'Emergency';
        const baseDiagnostic = isEmergency ? 149 : 89;
        const estimatedLabor = isEmergency ? 250 : 160;
        const breakdown = {
          title: `Preliminary Estimate: ${trade || 'Home Service'}`,
          description: description || 'Standard service call',
          lineItems: [
            { item: isEmergency ? 'Emergency Site Triage' : 'Standard Diagnostic', cost: baseDiagnostic },
            { item: 'Estimated Labor Allocation', cost: estimatedLabor },
            { item: 'Core Parts Allowance (Est.)', cost: 120 },
          ],
          total: baseDiagnostic + estimatedLabor + 120,
          disclaimer: 'Preliminary estimate. Final pricing subject to on-site inspection.'
        };
        return NextResponse.json({ result: breakdown });
      }

      default:
        return NextResponse.json({ error: 'Invalid AI action' }, { status: 400 });
    }
  } catch (error: any) {
    console.error("API AI Route Error:", error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}