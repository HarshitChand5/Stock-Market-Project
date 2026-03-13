import { NextResponse } from "next/server";
import { mockNews } from "@/lib/mock-data";

export async function GET() {
    try {
        // Try NewsAPI if key is configured
        if (process.env.NEWS_API_KEY) {
            try {
                // Fetch specifically for stock market news, sorted by newest first
                const res = await fetch(
                    `https://newsapi.org/v2/everything?q="stock market" OR "NSE" OR "BSE" OR "NIFTY" OR "SENSEX"&sortBy=publishedAt&language=en&pageSize=10&apiKey=${process.env.NEWS_API_KEY}`,
                    { next: { revalidate: 300 } } // 5 minute cache
                );

                if (res.ok) {
                    const data = await res.json();
                    
                    if (data.articles && data.articles.length > 0) {
                        const articles = data.articles.map((a: any, i: number) => ({
                            id: String(i),
                            title: a.title,
                            description: a.description || "",
                            url: a.url,
                            imageUrl: a.urlToImage || "",
                            source: a.source?.name || "Unknown",
                            publishedAt: a.publishedAt,
                            category: "markets",
                        }));
                        return NextResponse.json({ news: articles });
                    }
                }
                // If API key is present but call failed or returned nothing, don't fallback to mock 
                // if the user strictly wants "NO MOCK DATA".
                return NextResponse.json({ news: [], message: "No live news found at the moment." });
            } catch (err) {
                console.error("News API fetch failed:", err);
                return NextResponse.json({ news: [], error: "Live news service unavailable" });
            }
        }

        return NextResponse.json({ news: [], error: "News API key not configured" });
    } catch (error) {
        console.error("News API error:", error);
        return NextResponse.json({ error: "Failed to fetch news" }, { status: 500 });
    }
}
