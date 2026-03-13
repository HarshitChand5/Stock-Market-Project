"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    GraduationCap,
    BookOpen,
    BarChart3,
    Shield,
    ChevronRight,
    Clock,
    ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { learningContent } from "@/lib/mock-data";

const categoryIcons: Record<string, typeof BookOpen> = {
    "Stock Market Basics": BookOpen,
    "Technical Analysis": BarChart3,
    "Fundamental Analysis": GraduationCap,
    "Risk Management": Shield,
};

export default function LearnPage() {
    const [selectedArticle, setSelectedArticle] = useState<{
        title: string;
        content: string;
        category: string;
    } | null>(null);

    if (selectedArticle) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => setSelectedArticle(null)} className="mb-2">
                    <ArrowLeft className="h-4 w-4 mr-2" /> Back to Learning Center
                </Button>
                <Card>
                    <CardHeader>
                        <Badge variant="secondary" className="w-fit mb-2">{selectedArticle.category}</Badge>
                        <CardTitle className="text-2xl">{selectedArticle.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="prose prose-invert prose-emerald max-w-none">
                            {selectedArticle.content.split("\n").map((line, i) => {
                                if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-bold mt-6 mb-3 text-foreground">{line.replace("## ", "")}</h2>;
                                if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-semibold mt-4 mb-2 text-foreground">{line.replace("### ", "")}</h3>;
                                if (line.startsWith("- **")) {
                                    const [label, ...rest] = line.replace("- **", "").split("**:");
                                    return <p key={i} className="text-sm text-muted-foreground ml-4 mb-1"><strong className="text-foreground">{label}</strong>:{rest.join("**:")}</p>;
                                }
                                if (line.startsWith("- ")) return <p key={i} className="text-sm text-muted-foreground ml-4 mb-1">• {line.replace("- ", "")}</p>;
                                if (line.match(/^\d+\./)) return <p key={i} className="text-sm text-muted-foreground ml-4 mb-1">{line}</p>;
                                if (line.trim() === "") return <br key={i} />;
                                return <p key={i} className="text-sm text-muted-foreground mb-2">{line}</p>;
                            })}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">Learning Center</h1>
                    <p className="text-sm text-muted-foreground mt-0.5">Master the stock market from basics to advanced</p>
                </div>
            </div>

            {learningContent.map((section, i) => {
                const Icon = categoryIcons[section.category] || BookOpen;
                return (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <div className="flex items-center gap-2 mb-4">
                            <Icon className="h-5 w-5 text-emerald-400" />
                            <h2 className="text-lg font-semibold">{section.category}</h2>
                            <Badge variant="secondary" className="text-[10px]">{section.items.length} articles</Badge>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {section.items.map((article, j) => (
                                <Card
                                    key={j}
                                    className="group hover:border-emerald-500/30 transition-all cursor-pointer"
                                    onClick={() => setSelectedArticle({ ...article, category: section.category })}
                                >
                                    <CardContent className="p-5">
                                        <h3 className="font-semibold text-sm mb-2 group-hover:text-emerald-400 transition-colors">
                                            {article.title}
                                        </h3>
                                        <p className="text-xs text-muted-foreground line-clamp-2">{article.summary}</p>
                                        <div className="flex items-center justify-between mt-4">
                                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                                <Clock className="h-3 w-3" /> 5 min read
                                            </div>
                                            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-emerald-400 transition-colors" />
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </motion.div>
                );
            })}
        </motion.div>
    );
}
