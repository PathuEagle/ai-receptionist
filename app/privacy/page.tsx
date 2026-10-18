import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#060B14] text-slate-300 font-sans p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#00D2FF] hover:text-white transition-colors mb-10">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        
        <h1 className="text-3xl md:text-5xl font-black text-white mb-8">Privacy Policy</h1>
        <p className="text-sm text-slate-400 mb-8">Last Updated: October 2026</p>

        <div className="space-y-8 text-sm leading-relaxed">
          <section>
            <h2 className="text-xl font-bold text-white mb-3">1. Information We Collect</h2>
            <p>We collect information that you provide directly to us, including your name, email address, phone number, and physical address when you request a service, book an appointment, or communicate with our AI receptionist or staff.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">2. How We Use Your Information</h2>
            <p>We use the information we collect to provide, maintain, and improve our services. This includes dispatching technicians, sending appointment confirmations, delivering estimates, and requesting post-service feedback.</p>
          </section>

          <section className="p-6 bg-[#0E1726] border border-[#00D2FF]/30 rounded-xl">
            <h2 className="text-xl font-bold text-white mb-3">3. SMS Consent & Text Messaging Policy (10DLC Compliance)</h2>
            <p className="font-semibold text-[#00D2FF] mb-2">We deeply respect your privacy regarding mobile messaging.</p>
            <p><strong>No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.</strong> All the above categories exclude text messaging originator opt-in data and consent; this information will not be shared with any third parties.</p>
            <p className="mt-2">By providing your phone number, you consent to receive service-related text messages (e.g., booking links, technician arrival updates). You may opt-out at any time by replying STOP. Message and data rates may apply.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">4. Data Security</h2>
            <p>We implement appropriate technical and organizational measures to protect the personal information we collect and process about you against unauthorized access, alteration, disclosure, or destruction.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-white mb-3">5. Contact Us</h2>
            <p>If you have any questions about this Privacy Policy, please contact us at support@pathuai.site.</p>
          </section>
        </div>
      </div>
    </div>
  );
}