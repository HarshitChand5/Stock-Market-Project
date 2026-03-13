"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Shield,
    Users,
    BookOpen,
    Trash2,
    Plus,
    Edit3,
    Search,
    UserCheck,
    UserX,
} from "lucide-react";

// Users are now fetched dynamically from API

const mockArticles = [
    { id: "1", title: "What is the Stock Market?", category: "Basics", status: "Published", views: 1234 },
    { id: "2", title: "Technical Analysis Guide", category: "Technical", status: "Published", views: 892 },
    { id: "3", title: "Understanding P/E Ratios", category: "Fundamental", status: "Draft", views: 0 },
    { id: "4", title: "Risk Management 101", category: "Risk", status: "Published", views: 567 },
];

export default function AdminPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [userSearch, setUserSearch] = useState("");
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/admin/users");
            const data = await res.json();
            if (data.users) {
                setUsers(data.users);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to completely delete ${name}'s account and all their data?`)) return;
        
        try {
            const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
            if (res.ok) fetchUsers();
        } catch (error) {
            console.error("Failed to delete user", error);
        }
    };

    const toggleUserRole = async (id: string, currentRole: string) => {
        try {
            const newRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
            const res = await fetch(`/api/admin/users`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, role: newRole })
            });
            if (res.ok) fetchUsers();
        } catch (error) {
            console.error("Failed to update role", error);
        }
    };

    const filteredUsers = users.filter(
        (u) =>
            u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
            u.email.toLowerCase().includes(userSearch.toLowerCase())
    );

    if (loading) {
        return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 rounded-full border-t-transparent"></div></div>;
    }

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">Admin Panel</h1>
                    <p className="text-sm text-muted-foreground mt-0.5">Manage users, content, and platform settings</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { title: "Total Users", value: users.length.toString(), icon: Users, color: "from-emerald-500 to-green-500" },
                    { title: "Admins", value: users.filter((u) => u.role === "ADMIN").length.toString(), icon: UserCheck, color: "from-cyan-500 to-blue-500" },
                    { title: "Articles", value: "48", icon: BookOpen, color: "from-violet-500 to-purple-500" },
                    { title: "Inactive", value: "0", icon: UserX, color: "from-amber-500 to-orange-500" },
                ].map((stat, i) => (
                    <Card key={i}>
                        <CardContent className="p-5 flex items-start justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">{stat.title}</p>
                                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                            </div>
                            <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                <stat.icon className="h-5 w-5 text-white" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Tabs defaultValue="users" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="users"><Users className="h-3.5 w-3.5 mr-1" /> Users</TabsTrigger>
                    <TabsTrigger value="content"><BookOpen className="h-3.5 w-3.5 mr-1" /> Content</TabsTrigger>
                </TabsList>

                <TabsContent value="users">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">User Management</CardTitle>
                            <div className="relative w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input placeholder="Search users..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="pl-10 h-9" />
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Name</th>
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Email</th>
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Role</th>
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Status</th>
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Joined</th>
                                        <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((user) => (
                                        <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="px-4 py-3 text-sm font-medium">{user.name}</td>
                                            <td className="px-4 py-3 text-sm text-muted-foreground">{user.email}</td>
                                            <td className="px-4 py-3">
                                                <Badge variant={user.role === "ADMIN" ? "default" : "secondary"} className="text-[10px] cursor-pointer" onClick={() => toggleUserRole(user.id, user.role)}>
                                                    {user.role}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge variant="success" className="text-[10px]">Active</Badge>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400" onClick={() => handleDeleteUser(user.id, user.name)}>
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="content">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">Content Management</CardTitle>
                            <Button variant="gradient" size="sm"><Plus className="h-4 w-4 mr-1" /> New Article</Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-white/10">
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Title</th>
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Category</th>
                                        <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Status</th>
                                        <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Views</th>
                                        <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {mockArticles.map((article) => (
                                        <tr key={article.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                            <td className="px-4 py-3 text-sm font-medium">{article.title}</td>
                                            <td className="px-4 py-3"><Badge variant="secondary" className="text-[10px]">{article.category}</Badge></td>
                                            <td className="px-4 py-3"><Badge variant={article.status === "Published" ? "success" : "warning"} className="text-[10px]">{article.status}</Badge></td>
                                            <td className="px-4 py-3 text-sm text-right text-muted-foreground">{article.views.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="icon" className="h-7 w-7"><Edit3 className="h-3.5 w-3.5" /></Button>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400"><Trash2 className="h-3.5 w-3.5" /></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </motion.div>
    );
}
