import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { COMPANY, Fill, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | GreenLane Paw",
  description: "How GreenLane Paw collects, uses and protects your personal data and your pet's health records.",
};

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who We Are",
    content: (
      <p>
        GreenLane Paw is operated by <Fill>Company legal name</Fill>, <Fill>Registered office address</Fill>{" "}
        (&ldquo;we&rdquo;, &ldquo;us&rdquo;). We are the Data Fiduciary for the personal data described in this policy under
        India&apos;s Digital Personal Data Protection Act, 2023 (&ldquo;DPDP Act&rdquo;). This policy explains what we collect,
        why, and the choices you have.
      </p>
    ),
  },
  {
    id: "scope",
    title: "What This Policy Covers",
    content: (
      <p>This policy applies to the GreenLane Paw website, app, Paw AI, bookings and the Pet Shop. Care Partners (vets, groomers, trainers and others) you book through us may also handle your data under their own policies when they provide their service. If you are in the European Union, our <Link href="/gdpr-compliance">GDPR Compliance</Link> page explains your additional rights.</p>
    ),
  },
  {
    id: "collect",
    title: "Information We Collect",
    content: (
      <>
        <h3>Information you give us</h3>
        <ul>
          <li><strong>Account &amp; contact details:</strong> name, phone number, email address and delivery address.</li>
          <li><strong>Pet profiles:</strong> your pet&apos;s name, breed, age, weight, diet, vaccinations, health history and photos.</li>
          <li><strong>Bookings &amp; orders:</strong> services booked, appointment times, notes you add, and items you buy.</li>
          <li><strong>Conversations:</strong> questions you ask Paw AI and messages to our support team.</li>
        </ul>
        <h3>Information collected automatically</h3>
        <ul>
          <li>Device and browser type, IP address, pages viewed and app activity;</li>
          <li>Cookies and similar technologies, as described in our cookie settings.</li>
        </ul>
        <h3>Information from others</h3>
        <ul>
          <li>Visit notes and records from Care Partners you book, so your pet&apos;s profile stays complete;</li>
          <li>Activity or health data from smart pet devices you choose to connect;</li>
          <li>Payment confirmations from our payment partners (we never receive your full card number).</li>
        </ul>
      </>
    ),
  },
  {
    id: "use",
    title: "How We Use Your Information",
    content: (
      <ul>
        <li>To create your account and pet profiles, and to provide bookings, orders and deliveries;</li>
        <li>To power Paw AI insights and reminders for vaccines, medicines and refills;</li>
        <li>To share the right details with the Care Partner you book;</li>
        <li>To process payments, prevent fraud and keep the Platform secure;</li>
        <li>To answer your questions and send service messages about your bookings;</li>
        <li>With your consent, to understand how the Platform is used (analytics) and to send offers and pet-care tips (marketing).</li>
      </ul>
    ),
  },
  {
    id: "paw-ai",
    title: "Paw AI & Your Pet's Health Data",
    content: (
      <>
        <p>Paw AI uses your pet&apos;s profile and recent activity to give personalised guidance. Its answers are informational, and real vets make the medical calls.</p>
        <p>We do not sell your pet&apos;s health records, and we do not use them to train third-party AI models without your explicit consent.</p>
      </>
    ),
  },
  {
    id: "consent",
    title: "Consent & Legal Basis",
    content: (
      <>
        <p>We process personal data with your consent, or for legitimate uses permitted by the DPDP Act, such as providing a service you requested or meeting a legal obligation.</p>
        <p>You can withdraw consent at any time in your account settings, through <strong>Cookie Settings</strong>, or by emailing us. Withdrawing consent does not affect processing that already took place, but some features may stop working.</p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "How We Share Information",
    content: (
      <>
        <p><strong>We never sell your personal data.</strong> We share it only with:</p>
        <ul>
          <li>Care Partners you book, limited to what they need to look after your pet;</li>
          <li>Delivery, payment, cloud-hosting and communication providers who work for us under contract (Data Processors);</li>
          <li>Authorities, when the law requires it or to protect the safety of people or animals;</li>
          <li>A buyer or successor if our business is reorganised, with this policy continuing to apply.</li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    content: (
      <p>Essential cookies keep the Platform working and are always on. Analytics and marketing cookies are only used if you allow them. You can change your choice at any time from <strong>Cookie Settings</strong> in the website footer.</p>
    ),
  },
  {
    id: "retention",
    title: "How Long We Keep Data",
    content: (
      <p>We keep your data while your account is active and for as long as needed for the purposes above. When you delete your account, we erase or anonymise your personal data within <Fill>90 days</Fill>, except records we must keep by law (for example tax and invoice records).</p>
    ),
  },
  {
    id: "security",
    title: "How We Protect Data",
    content: (
      <p>We use encryption in transit and at rest, access controls, regular security reviews and staff training to protect your data. If a personal data breach occurs, we will notify the Data Protection Board of India and affected users as required by law.</p>
    ),
  },
  {
    id: "rights",
    title: "Your Rights",
    content: (
      <>
        <p>Under the DPDP Act you have the right to:</p>
        <ul>
          <li><strong>Access</strong> a summary of the personal data we hold about you and how it is used;</li>
          <li><strong>Correct, complete or update</strong> your data;</li>
          <li><strong>Erase</strong> your data when it is no longer needed or you withdraw consent;</li>
          <li><strong>Nominate</strong> someone to exercise your rights if you are unable to;</li>
          <li><strong>Grievance redressal</strong> through our Grievance Officer, and to escalate to the Data Protection Board of India.</li>
        </ul>
        <p>To use these rights, email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. We may ask you to verify your identity first.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    content: <p>The Platform is for adults. We do not knowingly collect personal data from anyone under 18 without verifiable consent from a parent or guardian.</p>,
  },
  {
    id: "transfers",
    title: "Where Data Is Stored",
    content: <p>Your data is stored on secure servers in <Fill>India / hosting region</Fill>. If we transfer data outside India, we do so only as permitted under the DPDP Act and with appropriate safeguards.</p>,
  },
  {
    id: "changes",
    title: "Changes to This Policy",
    content: <p>We may update this policy as GreenLane Paw grows. We will post the new version here with a new &ldquo;Last updated&rdquo; date, and tell you directly about important changes.</p>,
  },
  {
    id: "contact",
    title: "Contact & Grievance Officer",
    content: (
      <div className="legal-box">
        <p><strong>Grievance Officer:</strong> <Fill>Name, designation</Fill><br />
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
      path="/privacy-policy"
      eyebrow="PRIVACY"
      title={<>Privacy <span style={{ color: "#6ee7b7" }}>Policy</span></>}
      intro="Your pet's health records are private and never sold. Here is exactly what we collect, why we need it, and how you stay in control."
      updated="7 December 2026"
      sections={sections}
    />
  );
}
