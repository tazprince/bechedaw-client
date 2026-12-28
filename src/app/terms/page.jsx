export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-12">
      <div className="rounded-[32px] border border-[#e3dacb] bg-[#fffdf9] p-8 sm:p-10">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
          Marketplace Policy
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">
          Terms &amp; Conditions
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#13221c]/80">
          <p>
            <strong>1. Moderation &amp; Eligibility:</strong> Sellers require admin
            approval before publishing listings, and listings appear publicly only after approval.
          </p>
          <p>
            <strong>2. Payments &amp; Refunds:</strong> Totals are calculated on the server.
            Duplicate payments are blocked, and refunds on paid orders are handled by admins.
          </p>
          <p>
            <strong>3. Reviews &amp; Conduct:</strong> Buyers may submit one review per
            delivered order. Abusive accounts or fraudulent listings may be suspended.
          </p>
        </div>
      </div>
    </main>
  );
}