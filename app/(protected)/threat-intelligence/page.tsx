// pages/threat-intelligence.tsx
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { ThreatIntelligence  } from "./threat-intelligence";

export default function ThreatIntelligencePage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <h1 className="text-lg font-semibold">Threat Intelligence</h1>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          <ThreatIntelligence />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
