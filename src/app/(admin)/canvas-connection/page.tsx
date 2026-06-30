import { PageHeader } from "@/components/ui/page-header";
import { StatusPanel } from "@/components/ui/status-panel";

export default function CanvasConnectionPage() {
  return (
    <>
      <PageHeader
        title="Canvas Connection"
        description="Configure the Canvas tenant endpoint and access token placeholders that will later power API synchronization."
        action="Test connection"
      />
      <section className="grid gap-4 lg:grid-cols-2">
        <StatusPanel
          title="Tenant"
          status="Sandbox"
          description="Base URL is represented by CANVAS_BASE_URL in the environment. Real API calls are intentionally deferred."
        />
        <StatusPanel
          title="Access token"
          status="Placeholder"
          description="Secrets will be stored outside source control and used by Lambda sync workers in a later phase."
        />
      </section>
    </>
  );
}
