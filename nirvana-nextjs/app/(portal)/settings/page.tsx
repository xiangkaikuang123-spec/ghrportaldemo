import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader eyebrow="Account" title="Settings" subtitle="Appearance, security, notifications and privacy." />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6">
        <div className="card">
          <div className="eyebrow">Appearance &amp; Language</div>
          <Row label="Theme"><Badge variant="active">System</Badge></Row>
          <Row label="Language"><Badge variant="active">English</Badge></Row>
          <div className="eyebrow mt-4.5">Security</div>
          <Row label="Two-Factor Authentication"><Badge variant="approved">Enabled</Badge></Row>
          <Row label="Recent Login History">
            <button className="btn btn-outline !text-xs !px-3.5 !py-1.5">View</button>
          </Row>
        </div>
        <div className="card">
          <div className="eyebrow">Notification Preferences</div>
          <Row label="Email Notifications"><Badge variant="approved">On</Badge></Row>
          <Row label="SMS Notifications"><Badge variant="approved">On</Badge></Row>
          <div className="eyebrow mt-4.5">Privacy</div>
          <Row label="Download Personal Data">
            <button className="btn btn-outline !text-xs !px-3.5 !py-1.5">Request</button>
          </Row>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-line last:border-b-0">
      <div className="text-[12.5px] text-muted">{label}</div>
      {children}
    </div>
  );
}
