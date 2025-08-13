"use client";

import {
  Shield,
  AlertTriangle,
  Search,
  FileText,
  Users,
  Settings,
  Home,
  LogOut,
} from "lucide-react";
import Link from "next/link";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

const navigationItems = [
  { title: "Dashboard", url: "/", icon: Home, allowUser: true },
  {
    title: "Threat Intelligence",
    url: "/threat-intelligence",
    icon: Shield,
    allowUser: true,
  },
  { title: "IOC Scanner", url: "/ioc-scanner", icon: Search, allowUser: true },
  {
    title: "WAZUH Alerts",
    url: "/wazuh",
    icon: AlertTriangle,
    allowUser: true,
  },
  {
    title: "Case Ticketing",
    url: "/case-management",
    icon: FileText,
    allowUser: true,
  },
  { title: "Users", url: "/users", icon: Users, allowUser: false },
];

export function AppSidebar() {
  const { logout, user } = useAuth();
  const role = user?.role;

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-6 py-4">
          <Shield className="h-6 w-6 text-blue-600" />
          <span className="font-bold text-lg">WardenX</span>
          <Badge variant="outline" className="ml-auto text-xs">
            SOC
          </Badge>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-6">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => {
                if (!item.allowUser && role !== "ADMIN") return null;

                return (
                  <SidebarMenuItem key={item.title}>
                    <Link href={item.url}>
                      <SidebarMenuButton asChild className="w-full px-6">
                        <span>
                          <item.icon className="h-4 w-4 mr-2" />
                          {item.title}
                        </span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                );
              })}
              <SidebarMenuItem>
                <SidebarMenuButton
                  className="w-full px-6"
                  onClick={logout}
                  tooltip="Logout"
                >
                  <LogOut />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="px-6 py-4 text-sm text-muted-foreground">
          WardenX SOC v1.0
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
