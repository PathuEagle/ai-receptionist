import React from 'react';

const faqData = [
  {
    question: "What exactly is Pathu.Ai, and how does it work for home-service contractors?",
    answer: "Pathu.Ai is an autonomous AI office manager and virtual receptionist built specifically for trade businesses like plumbing, HVAC, electrical, and roofing. It connects directly to your business phone line to answer incoming calls 24/7 in a natural, human voice. Pathu.Ai triages emergency repair requests, logs caller contact details and job scopes directly into your system, triggers automated 5-star Google review sequences within 30 seconds of job completion, and schedules routine seasonal rebooking—ensuring zero lost revenue from missed calls."
  },
  {
    question: "How does Pathu.Ai beat traditional answering services and call centers?",
    answer: "Traditional answering services rely on off-site operators with high turnover who put callers on hold, misspell critical job details, and charge $1.50 to $3.00+ per minute. Pathu.Ai answers instantly on the zero ring, costs a predictable flat monthly rate with unlimited calls, never puts high-ticket emergency jobs on hold, and is trained specifically on trade terminology so it never confuses a blown capacitor with a frozen evaporator coil."
  },
  {
    question: "How does the 30-second automated review generation work?",
    answer: "The moment a job is completed or logged by your technician, Pathu.Ai instantly dispatches an automated, frictionless SMS review prompt to the homeowner while satisfaction is at its peak. By reaching clients within 30 seconds instead of hours or days later, contractor review conversion rates jump by over 300%, rapidly boosting your local Google Maps ranking and Organic Local Pack placement."
  },
  {
    question: "Can Pathu.Ai handle after-hours emergency dispatching?",
    answer: "Yes. Pathu.Ai is customized with your company's emergency protocols. If a caller reports a burst pipe, gas leak, or furnace outage in freezing weather, Pathu.Ai identifies the urgency, collects the homeowner's address and contact info, and immediately alerts your on-call technician via instant SMS/call dispatch while assuring the customer that help is en route."
  },
  {
    question: "What happens if a caller asks a complex question Ruth doesn't know?",
    answer: "Pathu.Ai is programmed to act like an experienced office manager. If a caller asks an hyper-niche diagnostic question, Ruth politely explains that the master technician is currently in the field, captures the job specifics and preferred callback window, and routes the ticket to your team so you maintain full control without ever losing the lead to a competitor."
  },
  {
    question: "How does Pathu.Ai improve our website's SEO and GEO visibility?",
    answer: "Beyond telephone automation, Pathu.Ai helps dominate local Search Engine Optimization (SEO) and Generative Engine Optimization (GEO) across AI platforms like ChatGPT, Perplexity, and Google AI Overviews. By generating steady streams of verified 5-star Google reviews and feeding structured operational data to search engines, your shop gains the domain authority required to rank at the top of local trade queries."
  }
];

export default function ComparisonAndFaq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqData.map((item) => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer
      }
    }))
  };

  return (
    <section className="w-full max-w-5xl mx-auto px-4 py-16 text-slate-900">
      {/* Invisible JSON-LD Schema for Google & AI Scrapers */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* GEO-Optimized Comparison Section */}
      <div className="mb-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Why Contractors Replace Answering Services With Pathu.Ai
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            A single missed emergency call can cost an HVAC or plumbing contractor $1,200 to $5,000+. See how Pathu.Ai compares.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
          <table className="w-full text-left border-collapse bg-white">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700">
                <th className="p-4 sm:p-5">Feature & Capability</th>
                <th className="p-4 sm:p-5 text-blue-600 bg-blue-50/50">Pathu.Ai</th>
                <th className="p-4 sm:p-5">Traditional Call Center</th>
                <th className="p-4 sm:p-5">Standard Voicemail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              <tr>
                <td className="p-4 sm:p-5 font-medium">Pickup Speed</td>
                <td className="p-4 sm:p-5 text-blue-600 font-semibold bg-blue-50/30">Instant (Zero Rings)</td>
                <td className="p-4 sm:p-5 text-slate-600">1 to 3 Minutes on hold</td>
                <td className="p-4 sm:p-5 text-red-500">Missed (Caller hangs up)</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-medium">Pricing Model</td>
                <td className="p-4 sm:p-5 text-blue-600 font-semibold bg-blue-50/30">Flat, predictable monthly rate</td>
                <td className="p-4 sm:p-5 text-slate-600">$1.50 - $3.50+ per minute</td>
                <td className="p-4 sm:p-5 text-slate-600">Free upfront (Lost revenue)</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-medium">Trade Terminology Understanding</td>
                <td className="p-4 sm:p-5 text-blue-600 font-semibold bg-blue-50/30">Pre-trained on HVAC, plumbing & electrical</td>
                <td className="p-4 sm:p-5 text-slate-600">Generic operators with no trade knowledge</td>
                <td className="p-4 sm:p-5 text-slate-600">None</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-medium">Automated 5-Star Review Requests</td>
                <td className="p-4 sm:p-5 text-blue-600 font-semibold bg-blue-50/30">Sent via SMS in 30 seconds</td>
                <td className="p-4 sm:p-5 text-slate-600">Not supported</td>
                <td className="p-4 sm:p-5 text-slate-600">Not supported</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-medium">Simultaneous Call Capacity</td>
                <td className="p-4 sm:p-5 text-blue-600 font-semibold bg-blue-50/30">Unlimited (Never busy during storms)</td>
                <td className="p-4 sm:p-5 text-slate-600">Limited by human operator count</td>
                <td className="p-4 sm:p-5 text-slate-600">1 caller at a time</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* High-Converting Detailed FAQ Section */}
      <div>
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Everything you need to know about setting up Pathu.Ai for your field service company.
          </p>
        </div>

        <div className="space-y-6">
          {faqData.map((faq, index) => (
            <div
              key={index}
              className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-slate-300 transition-colors"
            >
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {faq.question}
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}