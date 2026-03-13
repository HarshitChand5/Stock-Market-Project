"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "@/components/providers/theme-provider";
import { Settings, User, Bell, Palette, Shield, Key } from "lucide-react";

export default function SettingsPage() {
    const { theme, toggleTheme } = useTheme();

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl space-y-6">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-gray-500 to-zinc-500 flex items-center justify-center">
                    <Settings className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">Settings</h1>
                    <p className="text-sm text-muted-foreground mt-0.5">Manage your account preferences</p>
                </div>
            </div>

            {/* Profile */}
            <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                    <User className="h-4.5 w-4.5 text-muted-foreground" />
                    <CardTitle className="text-base">Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Name</Label>
                            <Input placeholder="Your name" />
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input type="email" placeholder="you@example.com" disabled />
                        </div>
                    </div>
                    <Button variant="gradient" size="sm">Save Changes</Button>
                </CardContent>
            </Card>

            {/* Appearance */}
            <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                    <Palette className="h-4.5 w-4.5 text-muted-foreground" />
                    <CardTitle className="text-base">Appearance</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium">Dark Mode</p>
                            <p className="text-xs text-muted-foreground">Toggle between dark and light theme</p>
                        </div>
                        <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
                    </div>
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                    <Bell className="h-4.5 w-4.5 text-muted-foreground" />
                    <CardTitle className="text-base">Notifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {["Price alerts", "Portfolio updates", "News alerts", "Prediction results"].map((item) => (
                        <div key={item} className="flex items-center justify-between">
                            <p className="text-sm">{item}</p>
                            <Switch defaultChecked />
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Security */}
            <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                    <Key className="h-4.5 w-4.5 text-muted-foreground" />
                    <CardTitle className="text-base">Security</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Current Password</Label>
                        <Input type="password" placeholder="••••••••" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>New Password</Label>
                            <Input type="password" placeholder="••••••••" />
                        </div>
                        <div className="space-y-2">
                            <Label>Confirm Password</Label>
                            <Input type="password" placeholder="••••••••" />
                        </div>
                    </div>
                    <Button variant="outline" size="sm">Update Password</Button>
                </CardContent>
            </Card>
        </motion.div>
    );
}
