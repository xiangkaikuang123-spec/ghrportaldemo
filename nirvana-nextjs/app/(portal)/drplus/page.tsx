import { PageHeader } from "@/components/PageHeader";

export default function DrPlusPage() {
  return (
    <div>
      <PageHeader eyebrow="DR PLUS" title="DR PLUS" subtitle="Supplementary reward programme units and history." />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
        <div className="card">
          <div className="eyebrow">Units Held</div>
          <div className="font-serif text-[26px] mt-1.5">4,110.00</div>
        </div>
        <div className="card">
          <div className="eyebrow">Status</div>
          <div className="font-serif text-[26px] mt-1.5">Active</div>
        </div>
        <div className="card">
          <div className="eyebrow">Last Activity</div>
          <div className="font-serif text-[26px] mt-1.5">08 Jul</div>
        </div>
      </div>
      <div className="card mt-5">
        <div className="eyebrow">Transaction History</div>
        <p className="text-[13px] text-muted mt-2">
          Mirrors the My GHR transaction table/search/filter/export pattern against the{" "}
          <code className="font-mono text-xs">drplus_transactions</code> table — see architecture doc §7.4.
        </p>
      </div>
    </div>
  );
}
