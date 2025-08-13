import { IOCScanner } from "./ioc-scanner";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export default function IOCScannerPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col h-full">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <h1 className="text-lg font-semibold">IOC Scanner</h1>
        </header>
        <div className="flex-1 overflow-auto p-4">
          <div className="max-w-full md:max-w-[calc(100vw-240px)] lg:max-w-[calc(100vw-280px)] transition-all duration-300">
            {/* Transition untuk animasi halus saat lebar berubah */}
            <IOCScanner />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}