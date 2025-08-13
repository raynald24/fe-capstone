"use client";

import { useRef } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

export default function WazuhPage() {
  const dashboardWindowRef = useRef<Window | null>(null);

  const openWazuhDashboard = () => {
    if (dashboardWindowRef.current && !dashboardWindowRef.current.closed) {
      dashboardWindowRef.current.focus();
    } else {
      dashboardWindowRef.current = window.open(
        "https://3e10f8d66b39.ngrok-free.app",
        "WazuhDashboard",
        "width=850,height=650,left=700,top=50,popup=yes"
      );
    }
  };
  
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <h1 className="text-lg font-semibold">WAZUH SIEM</h1>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Wazuh Dashboard</h2>
                <p className="text-muted-foreground">Monitoring keamanan dan log melalui Wazuh SIEM.</p>
              </div>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Akses Wazuh Dashboard</CardTitle>
                <CardDescription>
                  Klik tombol di bawah ini untuk membuka Wazuh Dashboard di jendela terpisah.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="min-h-[200px] flex items-center justify-center">
                  <Button onClick={openWazuhDashboard}>
                    <ExternalLink className="h-4 w-4 mr-2" /> Buka Wazuh Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
            
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}