import { NextRequest, NextResponse } from "next/server";
import yfPkg from 'yahoo-finance2';
const YFClass = (yfPkg as any).default || yfPkg;
const yahooFinance = new YFClass();

export const dynamic = "force-dynamic";

// Suppress yahoo-finance2 logger warnings for missing historical data
// Moved inside GET to prevent Next.js build-time execution errors
import { mockStocks, mockIndices } from "@/lib/mock-data";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const type = searchParams.get("type"); // "gainers" | "losers" | "indices" | "all"

    try {
        // Base sets of popular Indian symbols (Nifty 50 major constituents)
        const popularIndianStocks = [
            "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS", "ICICIBANK.NS", "SBIN.NS",
            "BHARTIARTL.NS", "ITC.NS", "LT.NS", "BAJFINANCE.NS", "HINDUNILVR.NS", "KOTAKBANK.NS",
            "AXISBANK.NS", "MARUTI.NS", "TATASTEEL.NS", "TATAMOTORS.NS", "SUNPHARMA.NS", 
            "M&M.NS", "ASIANPAINT.NS", "TITAN.NS", "WIPRO.NS", "HCLTECH.NS", "NTPC.NS",
            "POWERGRID.NS", "ULTRACEMCO.NS", "ONGC.NS", "NESTLEIND.NS", "JSWSTEEL.NS",
            "GRASIM.NS", "TECHM.NS", "HINDALCO.NS", "ADANIENT.NS", "TINDEXP.NS"
        ];
        const indianIndices = ["^NSEI", "^BSESN"];

        let symbolsToFetch: string[] = [];

        if (search) {
            symbolsToFetch = [search.toUpperCase()];
            if (!symbolsToFetch[0].includes('.')) {
                symbolsToFetch.push(`${search.toUpperCase()}.NS`);
            }
        } else if (type === 'indices') {
            symbolsToFetch = indianIndices;
        } else {
            symbolsToFetch = popularIndianStocks;
        }

        const quotes = await Promise.all(
            symbolsToFetch.map(async (sym) => {
                try {
                    const res = await yahooFinance.quote(sym);
                    const result = res as any;
                    
                    // Map index symbols to readable names, leave stocks as is
                    let displaySymbol = sym;
                    let companyName = result.shortName || result.longName || sym;
                    const isIndianIndex = sym === "^NSEI" || sym === "^BSESN";
                    
                    if (isIndianIndex) {
                        displaySymbol = sym === "^NSEI" ? "NIFTY 50" : "SENSEX";
                        companyName = displaySymbol;
                    }
                    
                    return {
                        symbol: displaySymbol,
                        companyName: companyName,
                        price: result.regularMarketPrice || 0,
                        change: result.regularMarketChange || 0,
                        changePercent: result.regularMarketChangePercent || 0,
                        volume: result.regularMarketVolume || 0,
                        marketCap: result.marketCap || 0,
                        isIndex: isIndianIndex,
                        high52: result.fiftyTwoWeekHigh || 0,
                        low52: result.fiftyTwoWeekLow || 0,
                    };
                } catch (err: any) {
                    console.error(`[DEBUG] Failed to fetch quote for ${sym}:`, err.message || err);
                    return null;
                }
            })
        );

        // Filter out any nulls
        let validQuotes = quotes.filter((q) => q !== null);

        // If the user searched and we tried two variants (e.g. RELIANCE and RELIANCE.NS), pick the one that returned data
        if (search && validQuotes.length > 0) {
            validQuotes = [validQuotes[0]]; 
        }

        let finalResponse = validQuotes;
        
        if (type === 'gainers') {
            finalResponse = validQuotes.sort((a: any, b: any) => b.changePercent - a.changePercent).slice(0, 5);
        } else if (type === 'losers') {
            finalResponse = validQuotes.sort((a: any, b: any) => a.changePercent - b.changePercent).slice(0, 5);
        } 
        
        if (type === 'indices') {
             return NextResponse.json({ indices: finalResponse });
        }

        return NextResponse.json({ stocks: finalResponse });
    } catch (error) {
        console.error("Stocks GET error:", error);
        return NextResponse.json({ error: "Failed to fetch stock data" }, { status: 500 });
    }
}
