import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const watchlist = await prisma.watchlist.findMany({
            where: { userId: token.sub }
        });
        return NextResponse.json({ watchlist });
    } catch (error) {
        console.error("Watchlist GET error:", error);
        return NextResponse.json({ error: "Failed to fetch watchlist" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { symbol, companyName } = body;

        if (!symbol) {
            return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
        }

        // avoid duplicates
        const existing = await prisma.watchlist.findFirst({
            where: { userId: token.sub, symbol: symbol.toUpperCase() }
        });
        
        if (existing) {
            return NextResponse.json({ message: "Already in watchlist" }, { status: 409 });
        }

        const newItem = await prisma.watchlist.create({
            data: {
                userId: token.sub,
                symbol: symbol.toUpperCase(),
                companyName: companyName || symbol.toUpperCase()
            }
        });

        return NextResponse.json({ message: "Added to watchlist", item: newItem });
    } catch (error) {
        console.error("Watchlist POST error:", error);
        return NextResponse.json({ error: "Failed to add to watchlist" }, { status: 500 });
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

        const result = await prisma.watchlist.deleteMany({
            where: {
                userId: token.sub,
                symbol: symbol.toUpperCase()
            }
        });
        
        if (result.count > 0) {
            return NextResponse.json({ message: "Removed from watchlist" });
        } else {
            return NextResponse.json({ error: "Stock not found in watchlist" }, { status: 404 });
        }
    } catch (error) {
        console.error("Watchlist DELETE error:", error);
        return NextResponse.json({ error: "Failed to remove from watchlist" }, { status: 500 });
    }
}
