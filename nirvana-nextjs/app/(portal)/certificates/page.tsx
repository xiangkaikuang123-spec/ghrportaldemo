import { certificates } from "@/lib/mock-data";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";

export default function CertificatesPage() {
  const [featured, ...rest] = certificates;
  return (
    <div>
      <PageHeader eyebrow="Documents" title="E-Certificate" subtitle="View, download or print your issued certificates." />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
        <div className="rounded-card p-6 bg-gradient-to-br from-ink to-ink-soft text-paper">
          <div className="eyebrow !text-gold-bright">Certificate No.</div>
          <div className="font-serif font-mono text-lg mt-1 mb-4.5">{featured.number}</div>
          <div className="flex justify-between text-[12.5px] text-[#c9c4b6]">
            <div>
              Customer
              <br />
              <b className="text-paper">Tan Li Wen</b>
            </div>
            <div>
              Issue Date
              <br />
              <b className="text-paper">{featured.issueDate}</b>
            </div>
            <div className="w-[54px] h-[54px] bg-white rounded-md flex items-center justify-center text-ink text-[9px]">
              QR
            </div>
          </div>
          <div className="flex gap-2 mt-5">
            <button className="btn btn-gold !text-xs !px-3.5 !py-1.5">Download PDF</button>
            <button className="btn !text-xs !px-3.5 !py-1.5 bg-white/10 text-white">Print</button>
          </div>
        </div>
        <div className="card">
          <div className="eyebrow">Other Certificates</div>
          {rest.map((c) => (
            <div key={c.number} className="flex items-center justify-between py-3 border-b border-line last:border-b-0">
              <span className="text-[13px] font-mono">{c.number}</span>
              <Badge variant={c.status === "ACTIVE" ? "active" : "neutral"}>{c.status === "ACTIVE" ? "Active" : "Expired"}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
