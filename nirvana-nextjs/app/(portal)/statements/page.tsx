import { statements } from "@/lib/mock-data";
import { PageHeader } from "@/components/PageHeader";

export default function StatementsPage() {
  return (
    <div>
      <PageHeader eyebrow="Documents" title="E-Statement" subtitle="Monthly reward and certificate summaries." />
      <div className="card mt-6">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-muted text-[11px] uppercase tracking-wide">
              <th className="pb-2.5 border-b border-line font-medium">Statement Period</th>
              <th className="pb-2.5 border-b border-line font-medium">Reward Summary</th>
              <th className="pb-2.5 border-b border-line font-medium">Closing Balance</th>
              <th className="pb-2.5 border-b border-line font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {statements.map((s) => (
              <tr key={s.period} className="border-b border-line last:border-b-0">
                <td className="py-3.5">{s.period}</td>
                <td className="py-3.5">{s.summary}</td>
                <td className="py-3.5 font-mono">RM {s.closingBalance.toFixed(2)}</td>
                <td className="py-3.5">
                  <button className="btn btn-outline !text-xs !px-3.5 !py-1.5">Download</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
