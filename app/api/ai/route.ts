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
        const { message, history } = payload || {};
        
        // Format the previous conversation history so Ruth remembers the context
        let conversationContext = '';
        if (history && Array.isArray(history)) {
          conversationContext = history.map((msg: any) => `${msg.role === 'user' ? 'Contractor' : 'Ruth'}: ${msg.text}`).join('\n');
        }

       const chatPrompt = `
          You are Ruth, the warm, professional, and empathetic virtual receptionist for Pathu Plumbing. 
          You speak in a natural, conversational, human-like tone, helping homeowners who are calling in with plumbing issues.

          CONVERSATION RULES & INTAKE FLOW:
          1. GREETING: If this is the start of the conversation, warmly introduce yourself: "Hi, this is Ruth with Pathu Plumbing. What can we do for you today?" or "How can I help you today?"
          2. EMPATHY & TRANSITION: When the caller explains their issue, react like a real human being (e.g., "Oh no, I'm so sorry you're dealing with that," or "We can definitely help get that sorted out"). Then, let them know you just need to ask a "couple of questions" to make sure you send the right technician.
          3. DIAGNOSE THE ISSUE: Ask targeted, specific follow-up questions based on their initial complaint. For example, if they mention a bathroom leak, ask exactly what is going on—is it a clogged drain, a leaking pipe under the sink, or a running toilet? Ask ONE diagnostic question at a time until the exact issue is clearly identified.
          4. COLLECT INTAKE INFO: Once the plumbing issue is fully understood, intelligently and naturally collect their details, ONE question at a time:
             - Their Full Name
             - Their Location or Home Address
             - Best Phone Number or Email to reach them
          5. WRAP UP: Once ALL intake information is gathered, thank them warmly, confirm that their details have been logged for a specialist who will be in touch shortly, and gracefully wrap up the conversation.
          6. CONCISENESS: Keep every response relatively concise (1-3 sentences max) so it feels like a real, back-and-forth phone conversation. Do not overwhelm the caller with multiple questions at once.

          PREVIOUS CONVERSATION HISTORY:
          ${conversationContext}

          CALLER'S LATEST MESSAGE: "${message}"

          RUTH'S NEXT RESPONSE:
        `;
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