// app/api/telnyx/voice/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  // When a customer calls your Telnyx number, Telnyx pings this route.
  // We return TeXML (XML) to tell Telnyx to speak to the caller and listen for their reply.
  
  const texmlResponse = `
    <?xml version="1.0" encoding="UTF-8"?>
    <Response>
      <Say voice="Polly.Matthew-Neural">
        Hello! You have reached the AI dispatch desk. Please describe your home service issue or emergency, and I will route it to our team.
      </Say>
      <!-- The Record tag captures their audio, transcribes it, and sends the text to another webhook so Gemini can analyze it -->
      <Record action="/api/telnyx/voice/transcription" transcribe="true" transcribeCallback="/api/telnyx/voice/transcription" maxLength="30" />
    </Response>
  `;

  return new NextResponse(texmlResponse.trim(), {
    headers: { 'Content-Type': 'text/xml' }
  });
}