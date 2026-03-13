"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Brain,
  TrendingUp,
  Shield,
  Zap,
  Globe,
  ArrowRight,
  ChevronRight,
  Star,
} from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    title: "Real-Time Market Data",
    description: "Track live stock prices, market indices, and top movers with beautiful interactive charts.",
    color: "from-emerald-500 to-green-500",
  },
  {
    icon: Brain,
    title: "AI Stock Predictions",
    description: "LSTM neural network predicts stock prices for the next 7 days with confidence intervals.",
    color: "from-cyan-500 to-blue-500",
  },
  {
    icon: BarChart3,
    title: "Portfolio Analytics",
    description: "Track your investments, calculate P/L, and visualize portfolio performance over time.",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: Shield,
    title: "Risk Management",
    description: "Understand your portfolio risk with diversification analysis and market exposure insights.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Zap,
    title: "Smart Watchlists",
    description: "Create custom watchlists and get real-time updates on your favorite stocks.",
    color: "from-pink-500 to-rose-500",
  },
  {
    icon: Globe,
    title: "Learning Center",
    description: "Comprehensive guides from basics to advanced trading strategies for all skill levels.",
    color: "from-teal-500 to-emerald-500",
  },
];

const stats = [
  { label: "Active Users", value: "50K+" },
  { label: "Stocks Tracked", value: "10K+" },
  { label: "AI Predictions", value: "1M+" },
  { label: "Accuracy Rate", value: "94%" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">StockSense AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="#stats" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</Link>
            <Link href="/learn" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Learn</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log In</Button>
            </Link>
            <Link href="/signup">
              <Button variant="gradient" size="sm">
                Get Started <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        {/* Background effects */}
        <div className="absolute inset-0 grid-bg" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-emerald-500/20 rounded-full blur-[128px]" />
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-cyan-500/15 rounded-full blur-[128px]" />

        <div className="relative max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 mb-8">
              <Zap className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-sm text-emerald-400">AI-Powered Stock Analysis</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tight mb-6"
          >
            Smarter Investing
            <br />
            <span className="gradient-text">Starts Here</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Harness the power of artificial intelligence to analyze stocks, predict market trends,
            and build a winning portfolio. Your intelligent trading companion.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center justify-center gap-4"
          >
            <Link href="/signup">
              <Button variant="gradient" size="xl">
                Start Free Trial <ChevronRight className="ml-1 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="xl">
                View Demo
              </Button>
            </Link>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 flex items-center justify-center gap-6 text-muted-foreground"
          >
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-2 text-sm">4.9/5 Rating</span>
            </div>
            <div className="h-4 w-px bg-white/20" />
            <span className="text-sm">Trusted by 50,000+ investors</span>
          </motion.div>
        </div>

        {/* Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative max-w-6xl mx-auto mt-20"
        >
          <div className="gradient-border rounded-xl overflow-hidden shadow-2xl shadow-emerald-500/10">
            <div className="bg-card p-1">
              <div className="bg-background rounded-lg p-6">
                {/* Mock dashboard preview */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <div className="h-3 w-3 rounded-full bg-amber-500" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="ml-2 text-xs text-muted-foreground">StockSense AI Dashboard</span>
                </div>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  {[
                    { label: "Portfolio Value", value: "$127,432", change: "+2.4%" },
                    { label: "Today's P/L", value: "+$3,247", change: "+1.8%" },
                    { label: "Total Gain", value: "+$27,432", change: "+27.4%" },
                    { label: "Watchlist Alerts", value: "5", change: "Active" },
                  ].map((stat, i) => (
                    <div key={i} className="rounded-lg bg-white/5 border border-white/10 p-4">
                      <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
                      <p className="text-xl font-bold">{stat.value}</p>
                      <p className="text-xs text-emerald-400 mt-1">{stat.change}</p>
                    </div>
                  ))}
                </div>
                <div className="h-48 rounded-lg bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 border border-white/10 flex items-center justify-center">
                  <div className="flex items-end gap-1 h-32">
                    {[40, 55, 45, 65, 50, 70, 60, 75, 68, 80, 72, 85, 78, 90, 82, 95, 88, 92, 96, 100].map((h, i) => (
                      <div
                        key={i}
                        className="w-3 rounded-t bg-gradient-to-t from-emerald-500 to-cyan-500 opacity-70"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <p className="text-4xl md:text-5xl font-black gradient-text">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-2">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to{" "}
              <span className="gradient-text">Trade Smarter</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Professional-grade tools powered by AI, designed for both beginners and experienced traders.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="group relative rounded-xl border border-white/10 bg-card/50 p-6 hover:border-emerald-500/30 transition-all duration-300"
              >
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${feature.color} mb-4`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative rounded-2xl border border-white/10 bg-card/50 p-12 overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px]" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Start Your <span className="gradient-text">Investment Journey?</span>
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                Join thousands of traders who are already using AI to make smarter investment decisions.
              </p>
              <Link href="/signup">
                <Button variant="gradient" size="xl">
                  Create Free Account <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold gradient-text">StockSense AI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; 2024 StockSense AI. All rights reserved. For educational purposes only.
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/learn" className="hover:text-foreground transition-colors">Learn</Link>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
            <Link href="/news" className="hover:text-foreground transition-colors">News</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
