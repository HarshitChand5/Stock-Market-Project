import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch user for balance
        const user = await prisma.user.findUnique({
            where: { id: token.sub },
            select: { balance: true }
        });

        if (!user) {
             return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Fetch recent transactions
        const transactions = await prisma.transaction.findMany({
            where: { userId: token.sub },
            orderBy: { createdAt: 'desc' },
            take: 20
        });

        return NextResponse.json({ balance: user.balance, transactions });

    } catch (error) {
        console.error("Wallet data fetch error:", error);
        return NextResponse.json({ error: "Failed to fetch wallet info" }, { status: 500 });
    }
}
