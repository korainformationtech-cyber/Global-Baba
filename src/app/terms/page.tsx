import Link from "next/link";

export const metadata = {
  title: "Terms & Conditions | Globalbaba",
  description: "Globalbaba B2B Procurement Terms & Conditions",
};

export default function TermsPage() {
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

      <h1 className="text-3xl font-bold tracking-tight">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
        Last updated: December 2026
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            1. B2B Platform Scope
          </h2>
          <p>
            Globalbaba operates as a B2B procurement and sourcing platform. All
            RFQs, quotations, and orders are intended for commercial business
            transactions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            2. RFQs &amp; Quotations
          </h2>
          <p>
            Submitting an RFQ does not constitute a binding purchase order.
            Quotations issued by Globalbaba are subject to Minimum Order
            Quantities (MOQ), lead times, and validity dates stated on the
            quotation.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            3. Pricing, Taxes &amp; Compliance
          </h2>
          <p>
            Quoted unit prices exclude applicable taxes (such as GST) and
            freight unless explicitly specified. Buyers are responsible for
            providing accurate company, billing, and tax registration details.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            4. Account Responsibility
          </h2>
          <p>
            You are responsible for maintaining the confidentiality of your
            account credentials and all activities performed under your buyer
            account.
          </p>
        </section>
      </div>
    </main>
  );
}
