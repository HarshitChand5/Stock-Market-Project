"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    TrendingUp,
    Briefcase,
    Star,
    GraduationCap,
    Newspaper,
    Brain,
    Settings,
    Shield,
    BarChart3,
    Wallet,
    CalendarClock
} from "lucide-react";

const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/market", label: "Market", icon: TrendingUp },
    { href: "/portfolio", label: "Portfolio", icon: Briefcase },
    { href: "/watchlist", label: "Watchlist", icon: Star },
    { href: "/wallet", label: "Wallet", icon: Wallet },
    { href: "/sip", label: "SIPs", icon: CalendarClock },
    { href: "/predictions", label: "AI Predictions", icon: Brain },
    { href: "/learn", label: "Learn", icon: GraduationCap },
    { href: "/news", label: "News", icon: Newspaper },
];

const bottomItems = [
    { href: "/admin", label: "Admin", icon: Shield },
    { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const { data: session } = useSession();

    return (
        <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-white/10 bg-card/50 backdrop-blur-xl">
            {/* Logo */}
            <div className="flex h-16 items-center gap-3 border-b border-white/10 px-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500">
                    <BarChart3 className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                        StockSense
                    </h1>
                    <p className="text-[10px] text-muted-foreground -mt-0.5">AI Platform</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
                <p className="px-3 mb-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Main Menu
                </p>
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400 border border-emerald-500/20"
                                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                            )}
                        >
                            <item.icon className={cn("h-4.5 w-4.5", isActive && "text-emerald-400")} />
                            {item.label}
                            {isActive && (
                                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 px-3 py-3 space-y-1">
                {bottomItems.map((item) => {
                    if (item.href === "/admin" && (session?.user as any)?.role !== "ADMIN") return null;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400"
                                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                            )}
                        >
                            <item.icon className="h-4.5 w-4.5" />
                            {item.label}
                        </Link>
                    );
                })}
            </div>
        </aside>
    );
}
