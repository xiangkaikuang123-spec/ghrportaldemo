import { currentUser, announcements, ghrSummary, certificates, statements } from "@/lib/mock-data";

export default function DashboardPage() {
  return (
    <div>
      <div className="eyebrow">Good afternoon</div>
      <h1 className="page-title">Welcome back, {currentUser.fullName}</h1>
      <p className="text-muted text-sm mt-1.5">
        Member since {new Date(currentUser.registrationDate).toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric" })}
        {" · "}Member ID {currentUser.memberId}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-5 mt-6">
        <div className="card">
          <div className="eyebrow">Reward Growth</div>
          <div className="flex items-center gap-6">
            <GrowthRings />
            <div>
              <div className="font-serif text-[38px] font-medium">{ghrSummary.unitsHeld.toLocaleString()}</div>
              <div className="text-muted text-[12.5px]">GHR Units held — outer ring</div>
              <div className="font-serif text-[20px] font-medium mt-2.5">
                RM {ghrSummary.rewardBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="text-muted text-[12.5px]">Reward balance — middle ring</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="eyebrow">Latest Announcement</div>
          {announcements.map((a) => (
            <div key={a.title}>
              <h3 className="font-serif text-lg mt-2 mb-1.5">{a.title}</h3>
              <p className="text-[13px] text-muted leading-relaxed">{a.description}</p>
            </div>
          ))}
          <div className="border-t border-line my-4" />
          <div className="eyebrow">Quick Actions</div>
          <div className="flex gap-2 mt-2 flex-wrap">
            <a href="/certificates" className="btn btn-outline !px-3.5 !py-1.5 !text-xs">
              Download Certificate
            </a>
            <a href="/profile" className="btn btn-outline !px-3.5 !py-1.5 !text-xs">
              Update Profile
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
        <div className="card">
          <div className="eyebrow">Recent Certificate</div>
          <p className="text-[13.5px] mt-1.5 font-mono">{certificates[0].number}</p>
          <p className="text-xs text-muted mt-0.5">Issued {certificates[0].issueDate}</p>
        </div>
        <div className="card">
          <div className="eyebrow">Latest E-Statement</div>
          <p className="text-[13.5px] mt-1.5">{statements[0].period} Statement</p>
          <p className="text-xs text-muted mt-0.5">
            Closing balance RM {statements[0].closingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="card">
          <div className="eyebrow">Reward Status</div>
          <p className="text-[13.5px] mt-1.5">{ghrSummary.rewardStatus}</p>
          <p className="text-xs text-muted mt-0.5">Expires {ghrSummary.expiryDate}</p>
        </div>
      </div>
    </div>
  );
}

// Signature visual element — concentric "growth rings" standing in for a KPI
// card grid, echoing durian husk cross-section / tree-ring growth motifs.
function GrowthRings() {
  return (
    <svg width="150" height="150" viewBox="0 0 150 150">
      <circle cx="75" cy="75" r="66" fill="none" stroke="#f2efe6" strokeWidth="10" />
      <circle
        cx="75" cy="75" r="66" fill="none" stroke="#b8963e" strokeWidth="10" strokeLinecap="round"
        strokeDasharray="414.7" strokeDashoffset="120" transform="rotate(-90 75 75)"
      />
      <circle cx="75" cy="75" r="50" fill="none" stroke="#f2efe6" strokeWidth="8" />
      <circle
        cx="75" cy="75" r="50" fill="none" stroke="#d9b96a" strokeWidth="8" strokeLinecap="round"
        strokeDasharray="314.2" strokeDashoffset="230" transform="rotate(-90 75 75)"
      />
      <circle cx="75" cy="75" r="34" fill="none" stroke="#f2efe6" strokeWidth="6" />
      <circle
        cx="75" cy="75" r="34" fill="none" stroke="#8a6f2c" strokeWidth="6" strokeLinecap="round"
        strokeDasharray="213.6" strokeDashoffset="60" transform="rotate(-90 75 75)"
      />
      <text x="75" y="80" textAnchor="middle" fontFamily="Fraunces, serif" fontSize="20" fill="#0b0b0a">
        72%
      </text>
    </svg>
  );
}
