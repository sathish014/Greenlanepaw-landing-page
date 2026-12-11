import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { COMPANY, Fill, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "GDPR Compliance | GreenLane Paw",
  description: "How GreenLane Paw protects the personal data of users in the European Union under the GDPR.",
};

const sections: LegalSection[] = [
  {
    id: "commitment",
    title: "Our Commitment",
    content: (
      <p>Privacy is built into GreenLane Paw from day one. While we are based in India, we follow the EU General Data Protection Regulation (GDPR) for anyone using our Platform from the European Union or European Economic Area. This page explains how, and adds to our <Link href="/privacy-policy">Privacy Policy</Link>.</p>
    ),
  },
  {
    id: "applies",
    title: "When the GDPR Applies",
    content: (
      <p>The GDPR applies when we offer our services to, or monitor the behaviour of, people in the EU/EEA, for example a pet parent who books a video consultation or uses Paw AI while living in Europe. <Fill>Company legal name</Fill> is the data controller for this processing.</p>
    ),
  },
  {
    id: "lawful-bases",
    title: "Lawful Bases for Processing",
    content: (
      <ul>
        <li><strong>Contract:</strong> to provide your account, pet profiles, bookings and orders;</li>
        <li><strong>Consent:</strong> for analytics and marketing cookies, marketing emails and connecting smart devices. You can withdraw it at any time;</li>
        <li><strong>Legitimate interests:</strong> to keep the Platform secure, prevent fraud and improve our services, balanced against your rights;</li>
        <li><strong>Legal obligation:</strong> to keep invoices and respond to lawful requests.</li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: "Your Rights Under the GDPR",
    content: (
      <ul>
        <li><strong>Access:</strong> get a copy of the personal data we hold about you;</li>
        <li><strong>Rectification:</strong> correct inaccurate or incomplete data;</li>
        <li><strong>Erasure:</strong> ask us to delete your data (&ldquo;right to be forgotten&rdquo;);</li>
        <li><strong>Restriction:</strong> limit how we use your data in certain cases;</li>
        <li><strong>Portability:</strong> receive your data, including pet records, in a machine-readable format;</li>
        <li><strong>Objection:</strong> object to processing based on legitimate interests or to direct marketing;</li>
        <li><strong>Withdraw consent</strong> at any time, without affecting earlier processing;</li>
        <li><strong>Complain</strong> to the data protection authority in your EU country.</li>
      </ul>
    ),
  },
  {
    id: "exercise",
    title: "How to Exercise Your Rights",
    content: (
      <p>Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> with the subject &ldquo;GDPR request&rdquo;. We will verify your identity and reply within one month. This can be extended by two more months for complex requests, in which case we will tell you why. Requests are free unless they are clearly unfounded or excessive.</p>
    ),
  },
  {
    id: "measures",
    title: "How We Protect Your Data",
    content: (
      <ul>
        <li>Encryption of data in transit and at rest;</li>
        <li>Role-based access, so staff and Care Partners only see what they need;</li>
        <li>Data minimisation: we only collect what is needed for each feature;</li>
        <li>Written data processing agreements with every service provider that handles personal data;</li>
        <li>Regular security reviews and team training.</li>
      </ul>
    ),
  },
  {
    id: "transfers",
    title: "International Data Transfers",
    content: <p>Because GreenLane Paw is based in India, EU personal data may be transferred outside the EEA. We protect these transfers with the European Commission&apos;s Standard Contractual Clauses and additional safeguards where needed.</p>,
  },
  {
    id: "breaches",
    title: "Data Breach Notification",
    content: <p>If a personal data breach puts your rights at risk, we will notify the relevant supervisory authority within 72 hours of becoming aware of it, and inform you without undue delay when the risk is high.</p>,
  },
  {
    id: "cookies",
    title: "Cookies & Consent",
    content: <p>Only essential cookies are set without your consent. Analytics and marketing cookies stay off until you turn them on in <strong>Cookie Settings</strong>, which you can change at any time from the footer of every page.</p>,
  },
  {
    id: "representative",
    title: "EU Representative",
    content: <p>Where required by Article 27 GDPR, our representative in the EU is <Fill>EU representative name and address</Fill>.</p>,
  },
  {
    id: "contact",
    title: "Contact",
    content: (
      <div className="legal-box">
        <p><strong>Data protection contact:</strong> <Fill>Name / Data Protection Officer</Fill><br />
        <strong>Email:</strong> <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a><br />
        <strong>Phone:</strong> {COMPANY.phone}<br />
        <strong>Address:</strong> {COMPANY.address}</p>
      </div>
    ),
  },
];

export default function Page() {
  return (
    <LegalPage
      path="/gdpr-compliance"
      eyebrow="DATA PROTECTION"
      title={<>GDPR <span style={{ color: "#d99a78" }}>Compliance</span></>}
      intro="Wherever you are, your data stays yours. Here is how we meet the EU's General Data Protection Regulation for pet parents in Europe."
      updated="7 December 2026"
      sections={sections}
    />
  );
}
