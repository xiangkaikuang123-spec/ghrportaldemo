import { notifications } from "@/lib/mock-data";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";

export default function NotificationsPage() {
  return (
    <div>
      <PageHeader eyebrow="Discover" title="Notifications" subtitle="Reward, system, certificate and approval updates." />
      <div className="card mt-6">
        {notifications.map((n) => (
          <div key={n.title} className="flex items-center justify-between py-3 border-b border-line last:border-b-0">
            <div>
              <b className="text-[13.5px]">{n.title}</b>
              <div className="text-xs text-muted">
                {n.category} · {n.date}
              </div>
            </div>
            {!n.read && <Badge variant="pending">Unread</Badge>}
          </div>
        ))}
      </div>
    </div>
  );
}
