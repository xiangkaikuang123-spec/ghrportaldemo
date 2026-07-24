import { PageHeader } from "@/components/PageHeader";

const ITEMS = [
  { category: "Events", title: "Annual Members Gala 2026", gradient: "from-gold-bright to-gold-dim" },
  { category: "CSR", title: "Orchard Community Programme", gradient: "from-ink-soft to-[#3a3226]" },
  { category: "Promotions", title: "Mid-Autumn Bonus Units", gradient: "from-line to-gold" },
];

export default function GalleryPage() {
  return (
    <div>
      <PageHeader eyebrow="Discover" title="Gallery" subtitle="Events, products, CSR, promotions and news." />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
        {ITEMS.map((item) => (
          <div key={item.title} className="rounded-card overflow-hidden border border-line bg-white shadow-card">
            <div className={`h-[140px] bg-gradient-to-br ${item.gradient}`} />
            <div className="p-3.5">
              <div className="eyebrow">{item.category}</div>
              <div className="text-[13.5px] font-semibold mt-1">{item.title}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
