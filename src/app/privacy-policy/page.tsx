import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Globalbaba",
  description: "Globalbaba B2B Procurement Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 text-[#0F172A] dark:text-[#F8FAFC]">
      <div className="mb-6">
        <Link
          href="/"
          className="text-sm font-medium text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
        >
          &larr; Back to Home
        </Link>
      </div>

      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            1. Information We Collect
          </h2>
          <p>
            When you register as a buyer or submit a Request for Quotation (RFQ)
            on Globalbaba, we collect business contact details (name, company
            name, email, phone number, GSTIN/tax details, and delivery
            addresses) as well as RFQ specifications and quotation history.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            2. How We Use Your Information
          </h2>
          <p>
            We use your information to process RFQs, prepare and deliver
            official quotations, coordinate sourcing and fulfillment, send
            transactional notifications, and maintain account security.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            3. Cookies &amp; Session Storage
          </h2>
          <p>
            We use essential authentication cookies to keep your buyer or
            admin session secure, and local storage to remember your theme,
            region preferences, and legal consent choice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            4. Data Protection &amp; Contact
          </h2>
          <p>
            Supplier internal codes and commercial terms are kept confidential
            and never exposed to unauthorized parties. For data requests or
            questions, contact our sourcing desk via your buyer portal.
          </p>
        </section>
      </div>
    </main>
  );
}
