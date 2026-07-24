import { currentUser, bankAccount, approvalHistory } from "@/lib/mock-data";
import { Badge } from "@/components/ui/Badge";

const READONLY_FIELDS = [
  { label: "Customer Name", value: currentUser.fullName },
  { label: "NRIC", value: currentUser.nric, mono: true },
  { label: "Member ID", value: currentUser.memberId, mono: true },
  { label: "Customer Number", value: currentUser.customerNumber, mono: true },
];

const EDITABLE_FIELDS = [
  { label: "Email", value: currentUser.email },
  { label: "Phone Number", value: currentUser.phone },
  { label: "Home Address", value: currentUser.address },
];

export default function ProfilePage() {
  const hasPending = bankAccount.status === "PENDING";

  return (
    <div>
      <div className="eyebrow">Account</div>
      <h1 className="page-title">My Profile</h1>
      <p className="text-muted text-sm mt-1.5">Manage your personal information and banking details.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6 items-start">
        <div className="card">
          <div className="eyebrow">Personal Information</div>
          {READONLY_FIELDS.map((f) => (
            <div key={f.label} className="flex items-center justify-between py-3.5 border-b border-line">
              <div>
                <div className="text-[12.5px] text-muted">
                  {f.label} <span className="text-[11px] text-[#a9a496]">🔒 read-only</span>
                </div>
                <div className={`text-sm font-medium mt-0.5 ${f.mono ? "font-mono" : ""}`}>{f.value}</div>
              </div>
            </div>
          ))}
          {EDITABLE_FIELDS.map((f) => (
            <div key={f.label} className="flex items-center justify-between py-3.5 border-b border-line last:border-b-0">
              <div>
                <div className="text-[12.5px] text-muted">{f.label}</div>
                <div className="text-sm font-medium mt-0.5">{f.value}</div>
              </div>
              <button className="btn btn-outline !px-3.5 !py-1.5 !text-xs">Edit</button>
            </div>
          ))}

          <div className="eyebrow mt-6">Bank Information</div>
          <div className="flex items-center justify-between py-3.5">
            <div>
              <div className="text-[12.5px] text-muted">Current Bank Account</div>
              <div className="text-sm font-medium mt-0.5">
                {bankAccount.bankName} · {bankAccount.accountMask}
              </div>
            </div>
            {hasPending && <Badge variant="pending">Pending Review</Badge>}
          </div>
          <button className="btn btn-gold !text-xs !px-3.5 !py-1.5 mt-1" disabled={hasPending}>
            Submit New Bank Info
          </button>
          {hasPending && (
            <p className="text-[11.5px] text-muted mt-2">
              A request is already under review — new submissions are locked until it&apos;s resolved.
            </p>
          )}
        </div>

        <div className="card">
          <div className="eyebrow">Bank Change · Approval History</div>
          <div className="mt-3.5">
            {approvalHistory.map((step, i) => (
              <div key={step.step} className="flex gap-3.5 py-3.5">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      step.state === "pending" ? "bg-line" : "bg-gold"
                    }`}
                  />
                  {i < approvalHistory.length - 1 && <div className="w-px flex-1 bg-line mt-1" />}
                </div>
                <div>
                  <div className={`text-[13.5px] font-semibold ${step.state === "pending" ? "text-muted" : ""}`}>
                    {step.step}
                  </div>
                  <div className="text-xs text-muted">
                    {step.date ? `${step.date} · ${step.detail}` : step.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
