"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Star, Plus, Trash2, TrendingUp, TrendingDown, Search } from "lucide-react";
import { mockStocks } from "@/lib/mock-data";
import { formatCurrency, formatPercent, formatLargeNumber } from "@/lib/utils";

export default function WatchlistPage() {
    const [watchlist, setWatchlist] = useState<any[]>([]);
    const [search, setSearch] = useState("");
    const [showSearch, setShowSearch] = useState(false);
    const [marketData, setMarketData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [wlRes, stocksRes] = await Promise.all([
                fetch("/api/watchlist"),
                fetch("/api/stocks")
            ]);
            
            const wlData = await wlRes.json();
            const stocksData = await stocksRes.json();
            
            if (stocksData.stocks) {
                setMarketData(stocksData.stocks);
            }

            if (wlData.watchlist && stocksData.stocks) {
                // Map watchlist items to full stock details from marketData
                const hydratedWatchlist = wlData.watchlist.map((item: any) => {
                    const stockDetails = stocksData.stocks.find((s: any) => s.symbol === item.symbol);
                    return stockDetails ? stockDetails : {
                        symbol: item.symbol,
                        companyName: item.companyName,
                        price: 0, change: 0, changePercent: 0, volume: 0
                    };
                });
                setWatchlist(hydratedWatchlist);
            }
        } catch (error) {
            console.error("Failed to fetch watchlist data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (stock: any) => {
        try {
            const res = await fetch("/api/watchlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    symbol: stock.symbol,
                    companyName: stock.companyName
                })
            });

            if (res.ok) {
                fetchData(); // Refresh list to ensure consistency
                setSearch("");
                setShowSearch(false);
            }
        } catch (error) {
            console.error("Error adding to watchlist:", error);
        }
    };

    const handleRemove = async (symbol: string) => {
        try {
            const res = await fetch(`/api/watchlist?symbol=${symbol}`, {
                method: "DELETE"
            });
            
            if (res.ok) {
                setWatchlist(watchlist.filter((w) => w.symbol !== symbol));
            }
        } catch (error) {
            console.error("Error removing from watchlist:", error);
        }
    };

    const searchResults = search.length > 0
        ? marketData.filter(
            (s) =>
                !watchlist.find((w) => w.symbol === s.symbol) &&
                (s.symbol.toLowerCase().includes(search.toLowerCase()) ||
                    s.companyName.toLowerCase().includes(search.toLowerCase()))
        )
        : [];

    if (loading) {
        return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 rounded-full border-t-transparent"></div></div>;
    }

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Watchlist</h1>
                    <p className="text-sm text-muted-foreground mt-1">Track stocks you&apos;re interested in</p>
                </div>
                <Button variant="gradient" size="sm" onClick={() => setShowSearch(!showSearch)}>
                    <Plus className="h-4 w-4 mr-1" /> Add Stock
                </Button>
            </div>

            {showSearch && (
                <Card>
                    <CardContent className="p-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search stock to add..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        {searchResults.length > 0 && (
                            <div className="mt-3 space-y-1">
                                {searchResults.slice(0, 5).map((stock) => (
                                    <div key={stock.symbol} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <span className="font-semibold text-sm">{stock.symbol}</span>
                                            <span className="text-xs text-muted-foreground">{stock.companyName}</span>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleAdd(stock)}
                                        >
                                            <Plus className="h-3.5 w-3.5 mr-1" /> Add
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Watchlist grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {watchlist.map((stock) => {
                    const isPositive = stock.change > 0;
                    return (
                        <motion.div key={stock.symbol} layout>
                            <Card className="group hover:border-emerald-500/30 transition-all relative">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-400"
                                    onClick={(e) => {
                                        e.preventDefault(); // Prevent navigating to stock implicitly when deleting
                                        handleRemove(stock.symbol);
                                    }}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                                <Link href={`/stock/${stock.symbol}`}>
                                    <CardContent className="p-5">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center">
                                                <span className="text-xs font-bold text-emerald-400">{stock.symbol.slice(0, 2)}</span>
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm">{stock.symbol}</p>
                                                <p className="text-[11px] text-muted-foreground truncate max-w-[120px]">{stock.companyName}</p>
                                            </div>
                                        </div>
                                        <p className="text-2xl font-bold">{formatCurrency(stock.price)}</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <Badge variant={isPositive ? "success" : "danger"} className="text-[10px]">
                                                {isPositive ? <TrendingUp className="h-2.5 w-2.5 mr-0.5" /> : <TrendingDown className="h-2.5 w-2.5 mr-0.5" />}
                                                {formatPercent(stock.changePercent)}
                                            </Badge>
                                            <span className="text-xs text-muted-foreground">Vol: {formatLargeNumber(stock.volume)}</span>
                                        </div>
                                    </CardContent>
                                </Link>
                                <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${isPositive ? "bg-emerald-500" : "bg-red-500"} opacity-0 group-hover:opacity-100 transition-opacity`} />
                            </Card>
                        </motion.div>
                    );
                })}
            </div>
        </motion.div>
    );
}
