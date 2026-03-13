"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    TrendingUp,
    TrendingDown,
    IndianRupee,
    BarChart3,
    Eye,
    Brain,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react";
import { mockStocks, mockIndices, generateMockPrediction } from "@/lib/mock-data";
import { formatCurrency, formatPercent, getStockChangeColor, formatLargeNumber } from "@/lib/utils";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { generateMockHistory } from "@/lib/mock-data";

const initialPortfolioHistory = generateMockHistory(30, 100000).map((p) => ({
    date: p.date,
    value: p.close * 700,
}));

const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
    const [stocks, setStocks] = React.useState<any[]>([]);
    const [indices, setIndices] = React.useState<any[]>([]);
    const [niftyHistory, setNiftyHistory] = React.useState<any[]>([]);
    const [sensexHistory, setSensexHistory] = React.useState<any[]>([]);
    const [news, setNews] = React.useState<any[]>([]);
    const [wallet, setWallet] = React.useState<any>({ balance: 0 });
    const [portfolio, setPortfolio] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        async function fetchData() {
            try {
                const [stocksRes, indicesRes, niftyRes, sensexRes, newsRes, walletRes, portfolioRes] = await Promise.all([
                    fetch("/api/stocks").then(res => res.json()),
                    fetch("/api/stocks?type=indices").then(res => res.json()),
                    fetch("/api/stocks/^NSEI").then(res => res.json()),
                    fetch("/api/stocks/^BSESN").then(res => res.json()),
                    fetch("/api/news").then(res => res.json()),
                    fetch("/api/wallet").then(res => res.json()),
                    fetch("/api/portfolio").then(res => res.json())
                ]);

                if (stocksRes.stocks) setStocks(stocksRes.stocks);
                if (indicesRes.indices) setIndices(indicesRes.indices);
                if (niftyRes.history) setNiftyHistory(niftyRes.history.map((h: any) => ({ date: h.date, value: h.close })));
                if (sensexRes.history) setSensexHistory(sensexRes.history.map((h: any) => ({ date: h.date, value: h.close })));
                if (newsRes.news) setNews(newsRes.news.slice(0, 3));
                if (walletRes.balance !== undefined) setWallet(walletRes);
                if (portfolioRes.portfolio) setPortfolio(portfolioRes.portfolio);
            } catch (err) {
                console.error("Failed to fetch dashboard data:", err);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Calculate Portfolio Statistics using enriched data from API
    const portfolioValue = portfolio.reduce((sum, holding) => {
        return sum + (holding.quantity * (holding.currentPrice || holding.purchasePrice));
    }, 0);

    const totalWealth = wallet.balance + portfolioValue;

    const todayPL = portfolio.reduce((sum, holding) => {
        const change = (holding.currentPrice || 0) - (holding.purchasePrice || 0);
        // If we want 'Today PL' based on daily change percent from API:
        const dailyChangePrice = (holding.currentPrice || 0) * ((holding.changePercent || 0) / 100);
        return sum + (holding.quantity * dailyChangePrice);
    }, 0);

    const totalGain = portfolio.reduce((sum, holding) => {
        const currentPrice = holding.currentPrice || holding.purchasePrice;
        return sum + (holding.quantity * (currentPrice - holding.purchasePrice));
    }, 0);

    const todayPLPercent = portfolioValue > 0 ? (todayPL / (portfolioValue - todayPL)) * 100 : 0;
    const totalCost = portfolio.reduce((sum, h) => sum + (h.quantity * h.purchasePrice), 0);
    const totalGainPercent = totalCost > 0 ? (totalGain / totalCost) * 100 : 0;

    const topGainers = [...stocks].sort((a, b) => b.changePercent - a.changePercent).slice(0, 5);
    const watchlistStocks = stocks.slice(0, 4);

    if (loading) {
        return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 rounded-full border-t-transparent"></div></div>;
    }

    return (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { title: "Portfolio Value", value: formatCurrency(totalWealth), change: `${totalGainPercent >= 0 ? "+" : ""}${totalGainPercent.toFixed(2)}%`, trend: totalGain >= 0 ? "up" : "down", icon: IndianRupee, color: "from-emerald-500 to-green-500" },
                    { title: "Today's P/L", value: `${todayPL >= 0 ? "+" : ""}${formatCurrency(todayPL)}`, change: `${todayPLPercent >= 0 ? "+" : ""}${todayPLPercent.toFixed(2)}%`, trend: todayPL >= 0 ? "up" : "down", icon: TrendingUp, color: "from-cyan-500 to-blue-500" },
                    { title: "Wallet Balance", value: formatCurrency(wallet.balance), change: `${wallet.transactions?.length || 0} Txns`, trend: "neutral", icon: BarChart3, color: "from-violet-500 to-purple-500" },
                    { title: "Holdings", value: `${portfolio.length} Stocks`, change: `${stocks.length} tracked`, trend: "neutral", icon: Eye, color: "from-amber-500 to-orange-500" },
                ].map((stat, i) => (
                    <motion.div key={i} variants={item}>
                        <Card className="relative overflow-hidden hover:border-emerald-500/30 transition-all duration-300 group">
                            <CardContent className="p-5">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">{stat.title}</p>
                                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                                        <div className="flex items-center gap-1 mt-1">
                                            {stat.trend === "up" ? (
                                                <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                                            ) : stat.trend === "down" ? (
                                                <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
                                            ) : null}
                                            <span className={`text-xs font-medium ${stat.trend === "up" ? "text-emerald-500" : stat.trend === "down" ? "text-red-500" : "text-muted-foreground"}`}>
                                                {stat.change}
                                            </span>
                                        </div>
                                    </div>
                                    <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity`}>
                                        <stat.icon className="h-5 w-5 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                            <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                        </Card>
                    </motion.div>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* NIFTY 50 Chart */}
                <motion.div variants={item}>
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <TrendingUp className="h-4.5 w-4.5 text-emerald-500" />
                                NIFTY 50
                            </CardTitle>
                            <span className="text-xs text-muted-foreground">90-Day History</span>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={280}>
                                <AreaChart data={niftyHistory}>
                                    <defs>
                                        <linearGradient id="niftyGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} tickFormatter={(v) => v ? v.slice(5) : ''} />
                                    <YAxis tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} domain={["auto", "auto"]} />
                                    <Tooltip
                                        contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(215, 20%, 18%)", borderRadius: "8px", fontSize: "12px" }}
                                        labelStyle={{ color: "hsl(215, 12%, 55%)" }}
                                        formatter={(v: number) => [v.toLocaleString("en-IN", { style: "currency", currency: "INR" }), "Value"]}
                                    />
                                    <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fill="url(#niftyGradient)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* SENSEX Chart */}
                <motion.div variants={item}>
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <TrendingUp className="h-4.5 w-4.5 text-cyan-400" />
                                SENSEX
                            </CardTitle>
                            <span className="text-xs text-muted-foreground">90-Day History</span>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={280}>
                                <AreaChart data={sensexHistory}>
                                    <defs>
                                        <linearGradient id="sensexGradient" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} tickFormatter={(v) => v ? v.slice(5) : ''} />
                                    <YAxis tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} domain={["auto", "auto"]} />
                                    <Tooltip
                                        contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(215, 20%, 18%)", borderRadius: "8px", fontSize: "12px" }}
                                        labelStyle={{ color: "hsl(215, 12%, 55%)" }}
                                        formatter={(v: number) => [v.toLocaleString("en-IN", { style: "currency", currency: "INR" }), "Value"]}
                                    />
                                    <Area type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={2} fill="url(#sensexGradient)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Market Indices + Watchlist Row */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Indices */}
                <motion.div variants={item}>
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Market Indices</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {indices.map((index) => (
                                <div key={index.symbol} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                    <div>
                                        <p className="font-medium text-sm">{index.companyName || index.name}</p>
                                        <p className="text-xs text-muted-foreground">{index.symbol}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium">{(index.price || index.value || 0).toLocaleString()}</p>
                                        <div className="flex items-center gap-1 justify-end">
                                            {index.change > 0 ? (
                                                <TrendingUp className="h-3 w-3 text-emerald-500" />
                                            ) : (
                                                <TrendingDown className="h-3 w-3 text-red-500" />
                                            )}
                                            <span className={`text-xs font-medium ${getStockChangeColor(index.change)}`}>
                                                {formatPercent(index.changePercent)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Watchlist */}
                <motion.div variants={item}>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <CardTitle className="text-base">Watchlist</CardTitle>
                            <Link href="/watchlist" className="text-xs text-emerald-400 hover:underline">View All</Link>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {watchlistStocks.map((stock) => (
                                <Link key={stock.symbol} href={`/stock/${stock.symbol}`}>
                                    <div className="flex items-center justify-between py-2 border-b border-white/5 last:border-0 hover:bg-white/5 rounded-lg px-2 -mx-2 transition-colors cursor-pointer">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center">
                                                <span className="text-xs font-bold text-emerald-400">{stock.symbol.slice(0, 2)}</span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">{stock.symbol}</p>
                                                <p className="text-xs text-muted-foreground truncate max-w-[120px]">{stock.companyName}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium">{formatCurrency(stock.price)}</p>
                                            <Badge variant={stock.change > 0 ? "success" : "danger"} className="text-[10px]">
                                                {formatPercent(stock.changePercent)}
                                            </Badge>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Top Gainers & News Row */}
            <div className="grid lg:grid-cols-3 gap-6">
                <motion.div variants={item} className="lg:col-span-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <CardTitle className="text-base">Top Gainers Today</CardTitle>
                            <Link href="/market" className="text-xs text-emerald-400 hover:underline">View Market</Link>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {topGainers.slice(0, 3).map((stock) => (
                                    <Link key={stock.symbol} href={`/stock/${stock.symbol}`}>
                                        <div className="rounded-lg border border-white/10 p-3 hover:border-emerald-500/30 transition-all cursor-pointer group">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-bold text-sm">{stock.symbol}</span>
                                                <Badge variant="success" className="text-[10px]">{formatPercent(stock.changePercent)}</Badge>
                                            </div>
                                            <p className="text-lg font-bold">{formatCurrency(stock.price)}</p>
                                            <p className="text-xs text-muted-foreground truncate">{stock.companyName}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div variants={item}>
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <CardTitle className="text-base">Latest Business News</CardTitle>
                            <Link href="/news" className="text-xs text-emerald-400 hover:underline">Read All</Link>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {news.length > 0 ? news.map((item: any) => (
                                <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="block group">
                                    <p className="text-sm font-medium line-clamp-2 group-hover:text-emerald-400 transition-colors">{item.title}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[10px] text-muted-foreground">{item.source}</span>
                                        <span className="text-[10px] text-muted-foreground">•</span>
                                        <span className="text-[10px] text-muted-foreground">{new Date(item.publishedAt).toLocaleDateString()}</span>
                                    </div>
                                </a>
                            )) : (
                                <p className="text-xs text-muted-foreground">No news available at the moment.</p>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </motion.div>
    );
}
