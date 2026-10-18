import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#060B14] text-slate-300 font-sans p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#00D2FF] hover:text-white transition-colors mb-10">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        
        <h1 className="text-3xl md:text-5xl font-black text-white mb-8">Terms of Service</h1>
        <p className="text-sm text-slate-400 mb-8">Last Updated: October 2026</p>

        <div className="space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Agreement to Terms</h2>
            <p>By accessing or using the services provided by Pathu.Ai, including our website, AI voice receptionist, and SMS communications, you agree to be bound by these Terms of Service.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. Communications & SMS Policy</h2>
            <p>By providing your phone number, you agree to receive automated and non-automated SMS/text messages from us regarding your service requests, appointments, and account updates. <strong>Message and data rates may apply.</strong></p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>To opt-in to communications, reply START or YES.</li>
              <li>To stop receiving text messages, reply <strong>STOP</strong>, CANCEL, or UNSUBSCRIBE to any message you receive from us.</li>
              <li>For assistance, reply <strong>HELP</strong>.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">3. Service Disclaimers</h2>
            <p>Our AI voice receptionist and automated scheduling tools are designed to facilitate business operations and dispatching. While we strive for absolute accuracy, Pathu.Ai does not guarantee that the AI interpretation of service issues will be perfectly accurate in every instance. Final service diagnosis must be performed by a qualified technician on-site.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Limitation of Liability</h2>
            <p>In no event shall Pathu.Ai, its directors, employees, or agents, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">5. Contact Information</h2>
            <p>Questions about the Terms of Service should be sent to us at support@pathuai.site.</p>
          </section>
        </div>
      </div>
    </div>
  );
}