import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { COMPANY, Fill, type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | GreenLane Paw",
  description: "The terms for using GreenLane Paw's pet-care platform, Paw AI, bookings and the Pet Shop.",
};

const sections: LegalSection[] = [
  {
    id: "company",
    title: "Company Information",
    content: (
      <>
        <p>
          These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your use of the GreenLane Paw website, app and services
          (together, the &ldquo;Platform&rdquo;). The Platform is operated by <Fill>Company legal name</Fill>, a company
          incorporated in India (CIN <Fill>CIN</Fill>), with its registered office at <Fill>Registered office address</Fill>{" "}
          (&ldquo;GreenLane Paw&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; or &ldquo;our&rdquo;).
        </p>
        <p>By creating an account, booking a service or placing an order, you agree to these Terms. If you do not agree, please do not use the Platform.</p>
      </>
    ),
  },
  {
    id: "services",
    title: "Scope of Services",
    content: (
      <>
        <p>GreenLane Paw is a connected pet-care platform. Through it you can:</p>
        <ul>
          <li>Book pet consultations (video or clinic), grooming, training, sitting, boarding, walking, travel, pet cab and memorial services;</li>
          <li>Use <strong>Paw AI</strong>, our AI health assistant, for general pet-care guidance and reminders;</li>
          <li>Keep a digital pet profile with vaccination records and health history;</li>
          <li>Buy food, treats, toys, grooming and health products from the Pet Shop, including the Monthly Care Box.</li>
        </ul>
        <p>Some services are delivered by independent, verified professionals (&ldquo;Care Partners&rdquo;) such as veterinarians, groomers and trainers. We connect you with them, and each Care Partner is responsible for the service they provide.</p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "Eligibility",
    content: (
      <p>You must be at least 18 years old and able to enter into a binding contract under Indian law to create an account or book services. You confirm that you are the owner or authorised caregiver of any pet you register.</p>
    ),
  },
  {
    id: "account",
    title: "Account Creation",
    content: (
      <>
        <p>Some features require an account. You are responsible for:</p>
        <ul>
          <li>Giving accurate, up-to-date information about yourself and your pets, including health history that a Care Partner may rely on;</li>
          <li>Keeping your login details confidential;</li>
          <li>All activity that happens under your account.</li>
        </ul>
        <p>Tell us straight away at <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> if you think your account has been misused.</p>
      </>
    ),
  },
  {
    id: "paw-ai",
    title: "Paw AI Is Not a Vet",
    content: (
      <>
        <div className="legal-box">
          <p><strong>Paw AI gives general information, not a diagnosis or treatment.</strong> It does not replace an examination by a licensed veterinarian. In an emergency, contact a vet or our 24/7 Vet Helpline ({COMPANY.phone}) immediately.</p>
        </div>
        <p>Paw AI&apos;s suggestions are based on the information in your pet&apos;s profile and may be incomplete or inaccurate. Medical decisions are always made by a qualified veterinarian.</p>
      </>
    ),
  },
  {
    id: "pricing",
    title: "Pricing & Payments",
    content: (
      <>
        <h3>Prices</h3>
        <p>Prices are shown in Indian Rupees (INR) and include applicable GST unless stated otherwise. The price shown when you confirm a booking or order is the price you pay.</p>
        <h3>Subscriptions</h3>
        <p>Plans such as the Monthly Care Box renew automatically each billing period until you cancel. We will show the renewal price and date before you subscribe.</p>
        <h3>Payments</h3>
        <p>Payments are processed securely by our payment partners (<Fill>payment gateway name</Fill>). We do not store your full card details.</p>
      </>
    ),
  },
  {
    id: "cancellation",
    title: "Cancellations & Refunds",
    content: (
      <>
        <ul>
          <li><strong>Service bookings:</strong> cancel free of charge up to <Fill>24 hours</Fill> before the appointment. Later cancellations or no-shows may be charged up to <Fill>50%</Fill> of the booking fee.</li>
          <li><strong>If we or a Care Partner cancel,</strong> you get a full refund or a free reschedule, your choice.</li>
          <li><strong>Pet Shop products:</strong> unopened items can be returned within <Fill>7 days</Fill> of delivery. Damaged, defective or wrong items are replaced or refunded in full.</li>
          <li><strong>Subscriptions:</strong> cancel any time from your account before the next billing date to stop future charges.</li>
        </ul>
        <p>Approved refunds go back to your original payment method within <Fill>5–7 working days</Fill>. Nothing in these Terms limits your rights under the Consumer Protection Act, 2019.</p>
      </>
    ),
  },
  {
    id: "delivery",
    title: "Pet Shop Orders & Delivery",
    content: (
      <p>We deliver to serviceable PIN codes shown at checkout. Delivery times are estimates. Free delivery applies to qualifying orders as described at checkout. Prescription medicines are only supplied against a valid veterinary prescription.</p>
    ),
  },
  {
    id: "availability",
    title: "Service Availability & Limitations",
    content: (
      <p>GreenLane Paw is launching soon, and some features may be offered as early access. We aim for high availability but cannot guarantee the Platform will always be uninterrupted or error-free. It may be paused for maintenance, updates or outages of third-party services. Care Partner availability depends on your location and time slot.</p>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable Use",
    content: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>Use the Platform for anything unlawful, or to harm, harass or deceive Care Partners, other users or animals;</li>
          <li>Upload false information, or content you do not have the right to share;</li>
          <li>Copy, scrape, reverse engineer or disrupt the Platform or Paw AI.</li>
        </ul>
        <p>We may suspend or close accounts that break these rules, especially where an animal&apos;s welfare is at risk.</p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Intellectual Property",
    content: (
      <p>The Platform, Paw AI, our software, designs and the GreenLane Paw name and logo belong to us or our licensors. We give you a limited, personal, non-transferable right to use the Platform while your account is active. Photos you share with #GreenLanePaw remain yours; by sharing them with us you allow us to feature them on our channels with credit.</p>
    ),
  },
  {
    id: "liability",
    title: "Liability Limitation",
    content: (
      <p>To the extent permitted by law, our total liability to you for any claim is limited to the amount you paid us in the 12 months before the claim, and we are not liable for indirect or consequential losses. We do not exclude liability that cannot be excluded by law, including for death or personal injury caused by our negligence.</p>
    ),
  },
  {
    id: "grievance",
    title: "Grievance Redressal",
    content: (
      <>
        <p>In line with the Consumer Protection (E-Commerce) Rules, 2020, you can raise a complaint with our Grievance Officer:</p>
        <div className="legal-box">
          <p><strong>Grievance Officer:</strong> <Fill>Name, designation</Fill><br />
          <strong>Email:</strong> <Fill>grievance email</Fill><br />
          <strong>Phone:</strong> {COMPANY.phone}</p>
        </div>
        <p>We acknowledge complaints within 48 hours and aim to resolve them within one month.</p>
      </>
    ),
  },
  {
    id: "law",
    title: "Governing Law & Jurisdiction",
    content: <p>These Terms are governed by the laws of India. Subject to your rights as a consumer, the courts at Bengaluru, Karnataka have exclusive jurisdiction.</p>,
  },
  {
    id: "changes",
    title: "Changes to These Terms",
    content: <p>We may update these Terms as the Platform grows. We will post the new version here with a new &ldquo;Last updated&rdquo; date, and tell you in advance of any important change.</p>,
  },
  {
    id: "contact",
    title: "Contact",
    content: (
      <p>
        Questions about these Terms? Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>, call {COMPANY.phone}, visit us at {COMPANY.address}, or use the{" "}
        <Link href="/#contact">contact section</Link> on our homepage. See also our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <LegalPage
      path="/terms-and-conditions"
      eyebrow="LEGAL"
      title={<>Terms &amp; <span style={{ color: "#d99a78" }}>Conditions</span></>}
      intro="The ground rules for using GreenLane Paw: bookings, Paw AI, the Pet Shop and how we treat you as a pet parent."
      updated="7 December 2026"
      sections={sections}
    />
  );
}
