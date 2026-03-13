import { NextRequest, NextResponse } from "next/server";
import { mockStocks, generateMockHistory } from "@/lib/mock-data";
import yfPkg from 'yahoo-finance2';
const YFClass = (yfPkg as any).default || yfPkg;
let yahooFinance: any;
try {
   yahooFinance = new YFClass();
} catch(e) {
   yahooFinance = YFClass;
}

export const dynamic = "force-dynamic";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ symbol: string }> }
) {
    const { symbol } = await params;
    const upperSymbol = symbol.toUpperCase();

    try {
        let stock = mockStocks.find((s) => s.symbol === upperSymbol);
        let currentPrice = stock?.price || 150;

        try {
            const res = await yahooFinance.quote(upperSymbol);
            const result = res as any;
            stock = {
                symbol: upperSymbol.replace(".NS", "").replace("^NSEI", "NIFTY 50").replace("^BSESN", "SENSEX"),
                companyName: result.shortName || result.longName || upperSymbol,
                price: result.regularMarketPrice || currentPrice,
                change: result.regularMarketChange || 0,
                changePercent: result.regularMarketChangePercent || 0,
                volume: result.regularMarketVolume || 0,
                marketCap: result.marketCap || 0,
                high52: result.fiftyTwoWeekHigh || 0, 
                low52: result.fiftyTwoWeekLow || 0,
                open: result.regularMarketOpen || 0,
                previousClose: result.regularMarketPreviousClose || 0,
                dayHigh: result.regularMarketDayHigh || 0,
                dayLow: result.regularMarketDayLow || 0
            };
            currentPrice = stock.price;
        } catch (err) {
            console.error(`Failed to fetch real quote for ${upperSymbol}:`, err);
            return NextResponse.json({ error: "Stock not found or API failed" }, { status: 404 });
        }

        let history: any[] = [];
        
        // Try to fetch real history (last 90 days)
        try {
            const p1 = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            const p2 = new Date().toISOString().split('T')[0];
            const hist = await yahooFinance.historical(upperSymbol, { period1: p1, period2: p2 });
            const historicalData = hist as any[];
            
            history = historicalData.map((day: any) => ({
                date: day.date.toISOString().split('T')[0],
                open: day.open,
                high: day.high,
                low: day.low,
                close: day.close,
                volume: day.volume
            }));
        } catch (err) {
            console.error(`Failed to fetch real history for ${upperSymbol}:`, err);
            // Return empty history instead of mock
            history = [];
        }

        return NextResponse.json({ stock: stock as any, history });
    } catch (error) {
        console.error("Stock detail API error:", error);
        return NextResponse.json({ error: "Failed to fetch stock details" }, { status: 500 });
    }
}
