"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Newspaper, ExternalLink, Clock } from "lucide-react";
import { mockNews } from "@/lib/mock-data";

export default function NewsPage() {
    const [news, setNews] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");

    React.useEffect(() => {
        async function fetchNews() {
            try {
                const res = await fetch("/api/news");
                const data = await res.json();
                if (data.news) {
                    setNews(data.news);
                } else if (data.error) {
                    setError(data.error);
                }
            } catch (err) {
                setError("Failed to load news");
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchNews();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <div className="animate-spin h-10 w-10 border-4 border-amber-500 rounded-full border-t-transparent"></div>
                <p className="text-muted-foreground animate-pulse">Fetching latest market updates...</p>
            </div>
        );
    }

    if (error || news.length === 0) {
        return (
            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                        <Newspaper className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Financial News</h1>
                        <p className="text-sm text-muted-foreground mt-0.5">Latest market updates and analysis</p>
                    </div>
                </div>
                <Card className="p-12 text-center border-dashed">
                    <p className="text-muted-foreground">{error || "No live stock market news available at the moment. Please try again later."}</p>
                </Card>
            </div>
        );
    }

    const featured = news[0];
    const rest = news.slice(1);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                    <Newspaper className="h-5 w-5 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">Financial News</h1>
                    <p className="text-sm text-muted-foreground mt-0.5">Latest market updates and analysis</p>
                </div>
            </div>

            {/* Featured */}
            <a href={featured.url} target="_blank" rel="noopener noreferrer" className="block">
                <Card className="overflow-hidden group hover:border-emerald-500/30 transition-all">
                    <div className="grid md:grid-cols-2">
                        <div className="h-64 md:h-auto bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center overflow-hidden">
                            {featured.imageUrl ? (
                                <img
                                    src={featured.imageUrl}
                                    alt={featured.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                                />
                            ) : (
                                <Newspaper className="h-12 w-12 text-white/20" />
                            )}
                        </div>
                        <CardContent className="p-6 flex flex-col justify-center">
                            <div className="flex items-center gap-2 mb-3">
                                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-0 uppercase tracking-wider text-[10px]">
                                    {featured.category}
                                </Badge>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Clock className="h-3 w-3" /> {new Date(featured.publishedAt).toLocaleDateString()}
                                </span>
                            </div>
                            <h2 className="text-2xl font-bold mb-3 group-hover:text-emerald-400 transition-colors leading-tight">{featured.title}</h2>
                            <p className="text-sm text-muted-foreground mb-6 line-clamp-3">{featured.description}</p>
                            <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{featured.source}</span>
                                <div className="flex items-center gap-1 text-emerald-400 text-xs font-medium">
                                    Read Full Story <ExternalLink className="h-3.5 w-3.5" />
                                </div>
                            </div>
                        </CardContent>
                    </div>
                </Card>
            </a>

            {/* News grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((item) => (
                    <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="block h-full">
                            <Card className="group hover:border-emerald-500/30 transition-all h-full overflow-hidden flex flex-col">
                                <div className="h-48 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 overflow-hidden relative">
                                    {item.imageUrl ? (
                                        <img
                                            src={item.imageUrl}
                                            alt={item.title}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Newspaper className="h-8 w-8 text-white/10" />
                                        </div>
                                    )}
                                    <Badge className="absolute top-3 left-3 bg-black/60 backdrop-blur-md border-0 text-[10px] uppercase tracking-tighter">
                                        {item.category}
                                    </Badge>
                                </div>
                                <CardContent className="p-5 flex flex-col flex-1">
                                    <span className="text-[10px] text-muted-foreground mb-2 flex items-center gap-1">
                                        <Clock className="h-3 w-3" /> {new Date(item.publishedAt).toLocaleDateString()}
                                    </span>
                                    <h3 className="font-bold text-base mb-2 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-muted-foreground line-clamp-3 mb-4 flex-1">{item.description}</p>
                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{item.source}</span>
                                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-emerald-400 transition-colors" />
                                    </div>
                                </CardContent>
                            </Card>
                        </a>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}
