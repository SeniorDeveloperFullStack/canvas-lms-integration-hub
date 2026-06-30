import { PageHeader } from "@/components/ui/page-header";
import { StatusPanel } from "@/components/ui/status-panel";

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Project-level controls for sync frequency, retention, and operational defaults."
        action="Save settings"
      />
      <section className="grid gap-4 lg:grid-cols-3">
        <StatusPanel
          title="Sync cadence"
          status="Manual"
          description="Scheduled Lambda events will be added after the Canvas API client and persistence layer are wired."
        />
        <StatusPanel
          title="Log retention"
          status="30 days"
          description="Sync audit entries will be retained in PostgreSQL for dashboard visibility and troubleshooting."
        />
        <StatusPanel
          title="Environment"
          status="Local"
          description="The current build is configured for local development with production-style boundaries."
        />
      </section>
    </>
  );
}
