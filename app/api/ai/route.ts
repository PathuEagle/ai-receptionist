import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(req: Request) {
  try {
    const { action, payload } = await req.json();
    
    // THE FIX: Switch back to the working lite model to bypass both the 404 and 503 errors
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-lite-latest' });

    switch (action) {
      // UPGRADED: Missed Call SMS with Language & Sentiment Detection
      case 'missed_call_sms': {
        const { callerName, issue, businessName, aiName } = payload;
        const company = businessName || 'our team';
        const botName = aiName || 'the virtual receptionist';
        
        const prompt = `
          You are ${botName}, the virtual receptionist for ${company}.
          A customer named ${callerName || 'a customer'} just missed our call. Their issue/voicemail is: "${issue}".
          
          TASK 1: Determine what language the customer is using.
          TASK 2: Draft a concise, warm text message (under 250 characters) IN THE CUSTOMER'S NATIVE LANGUAGE. Acknowledge their issue, let them know dispatch is reviewing it, and ask if they prefer to book a time or get a quick quote.
          TASK 3: Determine the sentiment/urgency. Is this an EMERGENCY (e.g., active leak, fire, no heat in winter), HOSTILE (angry/swearing), or STANDARD?

          Respond EXACTLY in this JSON format:
          {
            "detectedLanguage": "The language detected",
            "urgencyTag": "EMERGENCY or HOSTILE or STANDARD",
            "translatedSummaryForDispatcher": "A 1-sentence summary of their issue in English so our dispatcher understands.",
            "smsDraft": "The actual text message to send to the customer in their native language"
          }
        `;
        
        const result = await model.generateContent(prompt);
        const cleanJson = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const parsedResult = JSON.parse(cleanJson);
        
        return NextResponse.json({ result: parsedResult });
      }

      // NEW DEEP FEATURE: Social Media Generator
      case 'social_post': {
        const { jobDescription, trade, businessName } = payload;
        const company = businessName || 'our company';

        const prompt = `
          You are an expert social media manager for ${company}, a local ${trade} business.
          The technicians just finished a job with these notes: "${jobDescription}".
          
          Write an engaging, SEO-optimized "Before & After" style caption for Instagram and Facebook. 
          Highlight the problem, how our expert team solved it quickly, and include a call-to-action to book us.
          Include 5-7 highly relevant hashtags. Use appropriate emojis. Do not use placeholder brackets.
        `;

        const result = await model.generateContent(prompt);
        return NextResponse.json({ result: result.response.text().trim() });
      }

      // REAL AI: Review Responder
      case 'reply_review': {
        const { rating, reviewText, customerName, businessName, aiName } = payload;
        const prompt = `You are ${aiName || 'the assistant'} at ${businessName || 'our team'}. Write a professional response to this customer review. Customer: ${customerName}. Rating: ${rating}/5. Review: "${reviewText}". If 4-5 stars, thank them. If 1-3 stars, apologize professionally and ask them to call the office. 3 sentences max.`;
        const result = await model.generateContent(prompt);
        return NextResponse.json({ result: result.response.text().trim() });
      }

      // HYBRID AI: Quoting Engine
      case 'generate_quote': {
        const { description, trade, urgency } = payload;
        const isEmergency = urgency === 'emergency';
        const baseDiagnostic = isEmergency ? 149 : 89;
        const estimatedLabor = isEmergency ? 250 : 160;
        const breakdown = {
          title: `Preliminary Estimate: ${trade}`,
          description: description,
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
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}