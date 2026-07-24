import { ghrSummary, ghrTransactions } from "@/lib/mock-data";
import { Badge } from "@/components/ui/Badge";

export default function GhrPage() {
  return (
    <div>
      <div className="eyebrow">Golden Harvest Reward</div>
      <h1 className="page-title">My GHR</h1>
      <p className="text-muted text-sm mt-1.5">Units, reward status and full transaction history.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
        <div className="card">
          <div className="eyebrow">Units Held</div>
          <div className="font-serif text-[26px] mt-1.5">{ghrSummary.unitsHeld.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="card">
          <div className="eyebrow">Reward Balance</div>
          <div className="font-serif text-[26px] mt-1.5">
            RM {ghrSummary.rewardBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="card">
          <div className="eyebrow">Reward Expiry</div>
          <div className="font-serif text-[26px] mt-1.5">{ghrSummary.expiryDate}</div>
          <div className="mt-2">
            <Badge variant="active">{ghrSummary.rewardStatus}</Badge>
          </div>
        </div>
      </div>

      <div className="card mt-5">
        <div className="flex items-center justify-between mb-3.5">
          <div className="eyebrow !mb-0">Transaction History</div>
          <div className="flex gap-2">
            <button className="btn btn-outline !text-xs !px-3.5 !py-1.5">Filter</button>
            <button className="btn btn-outline !text-xs !px-3.5 !py-1.5">Export CSV</button>
          </div>
        </div>
        <table className="w-full text-[13px] border-collapse">
          <thead>
            <tr className="text-left text-muted text-[11px] uppercase tracking-wide">
              <th className="pb-2.5 border-b border-line font-medium">Date</th>
              <th className="pb-2.5 border-b border-line font-medium">Type</th>
              <th className="pb-2.5 border-b border-line font-medium">Description</th>
              <th className="pb-2.5 border-b border-line font-medium">Units</th>
              <th className="pb-2.5 border-b border-line font-medium">Amount</th>
              <th className="pb-2.5 border-b border-line font-medium">Balance</th>
            </tr>
          </thead>
          <tbody>
            {ghrTransactions.map((t) => (
              <tr key={t.date + t.description} className="border-b border-line last:border-b-0">
                <td className="py-3.5">{t.date}</td>
                <td className="py-3.5">{t.type}</td>
                <td className="py-3.5">{t.description}</td>
                <td className="py-3.5">
                  {t.units > 0 ? "+" : ""}
                  {t.units.toFixed(2)}
                </td>
                <td className={`py-3.5 font-mono ${t.amount > 0 ? "text-[#2f7a37] font-semibold" : t.amount < 0 ? "text-[#a13030] font-semibold" : ""}`}>
                  {t.amount > 0 ? "+ " : t.amount < 0 ? "− " : ""}RM {Math.abs(t.amount).toFixed(2)}
                </td>
                <td className="py-3.5 font-mono">RM {t.balance.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
