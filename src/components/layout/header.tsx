"use client";

import React from "react";
import { useTheme } from "@/components/providers/theme-provider";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Sun, Moon, Bell, Search, LogOut } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

export function Header() {
    const { theme, toggleTheme } = useTheme();
    const { data: session } = useSession();

    const initials = session?.user?.name
        ? session.user.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
        : "U";

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-card/50 backdrop-blur-xl px-6">
            {/* Search */}
            <div className="relative max-w-md flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Search stocks, news, articles..."
                    className="pl-10 bg-white/5 border-white/10 focus:border-emerald-500/50"
                />
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
                {/* Theme toggle */}
                <Button variant="ghost" size="icon" onClick={toggleTheme} className="relative">
                    {theme === "dark" ? (
                        <Sun className="h-4.5 w-4.5 text-amber-400" />
                    ) : (
                        <Moon className="h-4.5 w-4.5" />
                    )}
                </Button>

                {/* Notifications */}
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-4.5 w-4.5" />
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                        3
                    </span>
                </Button>

                {/* User */}
                <div className="flex items-center gap-3 pl-3 border-l border-white/10">
                    <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-cyan-500 text-white text-xs">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <div className="hidden md:block">
                        <p className="text-sm font-medium">{session?.user?.name || "User"}</p>
                        <p className="text-[11px] text-muted-foreground">{session?.user?.email || ""}</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => signOut({ callbackUrl: "/" })} title="Logout">
                        <LogOut className="h-4 w-4 text-muted-foreground" />
                    </Button>
                </div>
            </div>
        </header>
    );
}
