export function Topbar() {
  return (
    <div className="flex items-center justify-between px-8.5 py-4.5 border-b border-line bg-paper/90 backdrop-blur sticky top-0 z-10">
      <div className="flex items-center gap-2 bg-white border border-line rounded-full px-4 py-2 w-[340px] text-muted text-[13px]">
        <span>⌕</span>
        <span>Search certificates, statements, rewards…</span>
      </div>
      <div className="flex items-center gap-4.5">
        <button className="relative w-9 h-9 rounded-full border border-line bg-white flex items-center justify-center">
          🔔
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-gold border-2 border-paper" />
        </button>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gold-bright to-gold-dim flex items-center justify-center text-ink font-semibold text-[13px]">
          TL
        </div>
      </div>
    </div>
  );
}
