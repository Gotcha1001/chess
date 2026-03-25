"use client";

import * as React from "react";
import {
  Home,
  Users,
  Trophy,
  History,
  Bot,
  Swords,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { UserButton } from "@clerk/nextjs";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { label: "Dashboard",    path: "/dashboard",   icon: Home    },
  { label: "Lobby",        path: "/lobby",        icon: Users   },
  { label: "Play vs AI",   path: "/vs-ai",        icon: Bot     },
  { label: "Pass & Play",  path: "/local",        icon: Swords  },
  { label: "Game History", path: "/history",      icon: History },
  { label: "Leaderboard",  path: "/leaderboard",  icon: Trophy, badge: "🔥" },
  { label: "Settings",     path: "/settings",     icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setOpenMobile } = useSidebar();

  const handleNav = (path: string) => {
    router.push(path);
    setOpenMobile(false);
  };

  return (
    <Sidebar className="relative w-64 bg-slate-900">
      {/* Subtle animated background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.div
          className="absolute top-[-200px] left-[-200px] w-[500px] h-[500px] rounded-full bg-amber-500/5"
          animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -30, 0] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: "mirror" }}
        />
        <motion.div
          className="absolute bottom-[-200px] right-[-200px] w-[500px] h-[500px] rounded-full bg-slate-700/30"
          animate={{ scale: [1, 1.15, 1], x: [0, -30, 0], y: [0, 30, 0] }}
          transition={{ duration: 25, repeat: Infinity, repeatType: "mirror" }}
        />
      </div>

      {/* Header */}
      <SidebarHeader className="border-b border-slate-700 p-4 relative z-10">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 shadow-lg">
            <span className="text-lg leading-none">♟</span>
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-none tracking-tight text-white">
              Chess Arena
            </span>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest">
              Multiplayer Chess
            </span>
          </div>
        </Link>
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent className="relative z-10">
        <SidebarGroup>
          <SidebarGroupLabel className="text-slate-500">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map(({ label, path, icon: Icon, badge }) => (
                <SidebarMenuItem key={path}>
                  <SidebarMenuButton
                    onClick={() => handleNav(path)}
                    isActive={pathname === path}
                    className="cursor-pointer text-slate-300 hover:text-white hover:bg-slate-800 rounded-md data-[active=true]:bg-amber-500/20 data-[active=true]:text-amber-400"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="flex-1">{label}</span>
                    {badge && (
                      <Badge
                        variant="secondary"
                        className="ml-auto text-[10px] px-1.5 py-0 bg-slate-700 text-slate-300"
                      >
                        {badge}
                      </Badge>
                    )}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="border-t border-slate-700 p-4 relative z-10">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-300">
            My Account
          </span>
          <UserButton />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}