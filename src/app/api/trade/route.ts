import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import yfPkg from 'yahoo-finance2';
const YFClass = (yfPkg as any).default || yfPkg;
const yahooFinance = new YFClass();

// Initialized above

export async function POST(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        console.log("Trade request received:", body, "User:", token.sub);
        const { symbol, action, quantity } = body;

        if (!symbol || !['BUY', 'SELL'].includes(action) || !quantity || quantity <= 0) {
            return NextResponse.json({ error: "Invalid trade parameters" }, { status: 400 });
        }

        // 1. Fetch live price
        let livePrice = 0;
        let companyName = symbol;
        try {
            const sym = symbol.includes('.') ? symbol : `${symbol}.NS`;
            const quote = await yahooFinance.quote(sym) as any;
            console.log("Yahoo Finance Quote for", sym, ":", JSON.stringify(quote));
            livePrice = quote.regularMarketPrice;
            companyName = quote.shortName || quote.longName || symbol;
        } catch (error: any) {
            console.error("Yahoo Finance Error for", symbol, ":", error);
            return NextResponse.json({ error: `Could not fetch live price for ${symbol}. ${error.message}` }, { status: 400 });
        }

        if (!livePrice || livePrice <= 0) {
            return NextResponse.json({ error: "Invalid live price retrieved" }, { status: 400 });
        }

        const totalValue = livePrice * quantity;

        // 2. Wrap trade in a transaction to ensure atomic execution
        const result = await prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({ where: { id: token.sub as string } });
            console.log("Prisma User check:", user ? `Found (bal: ${user.balance})` : "Not Found", "ID:", token.sub);
            if (!user) throw new Error("Account not found. Your database was reset. Please Sign Out and Register again.");

            const portfolioItem = await tx.portfolio.findUnique({
                where: { userId_symbol: { userId: user.id, symbol } }
            });

            if (action === 'BUY') {
                if (user.balance < totalValue) {
                    throw new Error(`Insufficient funds. You need ₹${totalValue.toLocaleString('en-IN')} but have ₹${user.balance.toLocaleString('en-IN')}`);
                }

                // Deduct balance
                await tx.user.update({
                    where: { id: user.id },
                    data: { balance: { decrement: totalValue } }
                });

                // Update or create portfolio
                const newQuantity = (portfolioItem?.quantity || 0) + quantity;
                const previousTotalCost = (portfolioItem?.quantity || 0) * (portfolioItem?.purchasePrice || 0);
                const newTotalCost = previousTotalCost + totalValue;
                const newAvgCost = newTotalCost / newQuantity;

                if (portfolioItem) {
                    await tx.portfolio.update({
                        where: { id: portfolioItem.id },
                        data: { quantity: newQuantity, purchasePrice: newAvgCost }
                    });
                } else {
                    await tx.portfolio.create({
                        data: {
                            userId: user.id,
                            symbol,
                            companyName,
                            quantity: newQuantity,
                            purchasePrice: newAvgCost
                        }
                    });
                }
            } else if (action === 'SELL') {
                if (!portfolioItem || portfolioItem.quantity < quantity) {
                    throw new Error(`Insufficient shares. You only own ${portfolioItem?.quantity || 0} shares of ${symbol}.`);
                }

                // Add balance
                await tx.user.update({
                    where: { id: user.id },
                    data: { balance: { increment: totalValue } }
                });

                const newQuantity = portfolioItem.quantity - quantity;
                if (newQuantity === 0) {
                    await tx.portfolio.delete({ where: { id: portfolioItem.id } });
                } else {
                    await tx.portfolio.update({
                        where: { id: portfolioItem.id },
                        data: { quantity: newQuantity }
                    });
                }
            }

            // Record the transaction
            const transactionRecord = await tx.transaction.create({
                data: {
                    userId: user.id,
                    type: action,
                    amount: totalValue,
                    status: "COMPLETED",
                    assetSymbol: symbol,
                    quantity: quantity
                }
            });

            return transactionRecord;
        });

        return NextResponse.json({
            message: `Successfully executed ${action} for ${quantity} shares of ${symbol}`,
            transaction: result
        });

    } catch (error: any) {
        console.error("Trade execution error:", error);
        return NextResponse.json({ error: error.message || "Failed to execute trade" }, { status: 500 });
    }
}
