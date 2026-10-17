export default function FaqSchema() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [{
      "@type": "Question",
      "name": "How does an AI receptionist help HVAC and plumbing contractors?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "An AI receptionist answers missed after-hours calls instantly, collects customer intake information (name, phone, trade issue), logs the data, and prevents contractors from losing emergency jobs to competitors."
      }
    }, {
      "@type": "Question",
      "name": "Can an AI answering service get me more Google reviews?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Pathu.Ai automatically sends 5-star Google review request links to customers within 30 seconds of finishing a service call."
      }
    }]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}