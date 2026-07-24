"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/profile", label: "My Profile" },
    ],
  },
  {
    label: "Rewards",
    items: [
      { href: "/ghr", label: "My GHR" },
      { href: "/drplus", label: "DR PLUS" },
      { href: "/certificates", label: "E-Certificate" },
      { href: "/statements", label: "E-Statement" },
    ],
  },
  {
    label: "Discover",
    items: [
      { href: "/gallery", label: "Gallery" },
      { href: "/notifications", label: "Notifications" },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[230px] shrink-0 bg-ink text-paper px-4.5 py-7 sticky top-0 h-screen flex flex-col">
      <div className="flex items-center gap-2.5 px-2 pb-7">
        <div className="w-8.5 h-8.5 rounded-full border border-gold-bright flex items-center justify-center">
          <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-gold-bright to-gold-dim" />
        </div>
        <div className="font-serif text-[14.5px] leading-tight">
          Nirvana Durian
          <span className="block text-gold-bright font-medium text-[11px] tracking-widest uppercase mt-0.5">
            Rewards Portal
          </span>
        </div>
      </div>

      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="mb-5">
          <div className="text-[10.5px] tracking-[0.14em] uppercase text-[#8b877a] px-3 pb-2">
            {group.label}
          </div>
          {group.items.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-[13.5px] transition-colors ${
                  active
                    ? "bg-gold-bright/10 text-gold-bright font-medium"
                    : "text-[#d8d4c8] hover:bg-white/5 hover:text-paper"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}

      <div className="mt-auto">
        <Link
          href="/settings"
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-[13.5px] text-[#d8d4c8] hover:bg-white/5 hover:text-paper"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
          Settings
        </Link>
        <Link
          href="/login"
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-[13.5px] text-[#d8d4c8] hover:bg-white/5 hover:text-paper"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
          Logout
        </Link>
      </div>
    </aside>
  );
}
