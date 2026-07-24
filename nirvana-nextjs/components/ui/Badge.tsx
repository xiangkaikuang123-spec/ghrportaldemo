const VARIANTS: Record<string, string> = {
  pending: "bg-[#fbf1de] text-[#96701c]",
  approved: "bg-[#e9f5ea] text-[#2f7a37]",
  rejected: "bg-[#fbeaea] text-[#a13030]",
  active: "bg-[#eef1fb] text-[#3c4fa0]",
  neutral: "bg-paper-dim text-muted",
};

export function Badge({
  variant = "neutral",
  children,
}: {
  variant?: keyof typeof VARIANTS;
  children: React.ReactNode;
}) {
  return <span className={`badge-pill ${VARIANTS[variant]}`}>{children}</span>;
}
