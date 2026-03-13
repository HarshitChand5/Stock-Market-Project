import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import yfPkg from 'yahoo-finance2';
const YFClass = (yfPkg as any).default || yfPkg;
let yahooFinance: any;
try {
   yahooFinance = new YFClass();
} catch(e) {
   yahooFinance = YFClass;
}

export async function GET(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const portfolioItems = await prisma.portfolio.findMany({
            where: { userId: token.sub }
        });

        // Fetch live prices for all items in portfolio
        const portfolioWithPrices = await Promise.all(
            portfolioItems.map(async (item) => {
                let currentPrice = item.purchasePrice;
                let changePercent = 0;
                
                try {
                    const sym = item.symbol.includes('.') ? item.symbol : `${item.symbol}.NS`;
                    const quote = await yahooFinance.quote(sym);
                    currentPrice = quote.regularMarketPrice || item.purchasePrice;
                    changePercent = quote.regularMarketChangePercent || 0;
                } catch (error) {
                    console.error(`Failed to fetch price for ${item.symbol}:`, error);
                }

                return {
                    ...item,
                    currentPrice,
                    changePercent
                };
            })
        );

        return NextResponse.json({ portfolio: portfolioWithPrices });
    } catch (error) {
        console.error("Portfolio GET error:", error);
        return NextResponse.json({ error: "Failed to fetch portfolio" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { symbol, companyName, quantity, purchasePrice } = body;

        if (!symbol || !quantity || !purchasePrice) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const newItem = await prisma.portfolio.create({
            data: {
                userId: token.sub,
                symbol: symbol.toUpperCase(),
                companyName: companyName || symbol.toUpperCase(),
                quantity: Number(quantity),
                purchasePrice: Number(purchasePrice)
            }
        });

        return NextResponse.json({ message: "Stock added", item: newItem });
    } catch (error) {
        console.error("Portfolio POST error:", error);
        return NextResponse.json({ error: "Failed to add to portfolio" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const symbol = searchParams.get("symbol");

        if (!symbol) {
            return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
        }

        const result = await prisma.portfolio.deleteMany({
            where: {
                userId: token.sub,
                symbol: symbol.toUpperCase()
            }
        });

        if (result.count > 0) {
            return NextResponse.json({ message: "Stock removed" });
        } else {
            return NextResponse.json({ error: "Stock not found in portfolio" }, { status: 404 });
        }
    } catch (error) {
        console.error("Portfolio DELETE error:", error);
        return NextResponse.json({ error: "Failed to remove from portfolio" }, { status: 500 });
    }
}
