import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const sips = await prisma.sIP.findMany({
            where: { userId: token.sub },
            orderBy: { createdAt: 'desc' }
        });

        // Normally, a cron job processes SIPs. Given this is a serverless frontend test environment,
        // we'll "process" due SIPs lazily on GET requests to the SIP dashboard for demonstration purposes.
        const dueSips = sips.filter(sip => sip.isActive && new Date(sip.nextRunDate) <= new Date());
        
        if (dueSips.length > 0) {
            const user = await prisma.user.findUnique({ where: { id: token.sub } });
            if (user) {
                for (const sip of dueSips) {
                    // Try to execute via local trade logic simulation
                    try {
                        if (user.balance >= sip.amount) {
                            // Assume user gets fractional shares based on standard stock price or we just record it 
                            // as a pure deposit to portfolio value. For now, we will just record the transaction and deduct balance.
                            // Real app would fetch live price here and calculate exact quantity.
                            
                            await prisma.$transaction(async (tx) => {
                                // Deduct balance
                                await tx.user.update({
                                     where: { id: user.id },
                                     data: { balance: { decrement: sip.amount } }
                                });
                                // Add transaction
                                await tx.transaction.create({
                                     data: {
                                         userId: user.id,
                                         type: "SIP_DEDUCTION",
                                         amount: sip.amount,
                                         status: "COMPLETED",
                                         assetSymbol: sip.symbol
                                     }
                                });
                                // Update SIP next run date
                                const nextDate = new Date(sip.nextRunDate);
                                if (sip.frequency === 'MONTHLY') nextDate.setMonth(nextDate.getMonth() + 1);
                                else if (sip.frequency === 'WEEKLY') nextDate.setDate(nextDate.getDate() + 7);
                                
                                await tx.sIP.update({
                                    where: { id: sip.id },
                                    data: { nextRunDate: nextDate }
                                });
                            });
                        }
                    } catch (e) {
                         console.error("Failed to auto-execute SIP", sip.id, e);
                    }
                }
            }
        }

        // Re-fetch after processing
        const updatedSips = await prisma.sIP.findMany({
            where: { userId: token.sub },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json({ sips: updatedSips });
    } catch (error: any) {
        console.error("SIP GET error:", error);
        return NextResponse.json({ error: "Failed to fetch SIPs" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { symbol, amount, frequency } = await req.json();

        if (!symbol || !amount || amount <= 0 || !['MONTHLY', 'WEEKLY'].includes(frequency)) {
            return NextResponse.json({ error: "Invalid SIP parameters" }, { status: 400 });
        }

        const nextDate = new Date();
        if (frequency === 'MONTHLY') nextDate.setMonth(nextDate.getMonth() + 1);
        else if (frequency === 'WEEKLY') nextDate.setDate(nextDate.getDate() + 7);

        const sip = await prisma.sIP.create({
            data: {
                userId: token.sub,
                symbol,
                amount,
                frequency,
                nextRunDate: nextDate,
                isActive: true
            }
        });

        return NextResponse.json({ message: "SIP created successfully", sip });
    } catch (error: any) {
        console.error("SIP POST error:", error);
        return NextResponse.json({ error: "Failed to create SIP" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const sipId = searchParams.get("id");

        if (!sipId) {
            return NextResponse.json({ error: "Missing SIP ID" }, { status: 400 });
        }

        await prisma.sIP.update({
             where: { id: sipId, userId: token.sub },
             data: { isActive: false }
        });

        return NextResponse.json({ message: "SIP cancelled successfully" });
    } catch (error: any) {
        console.error("SIP DELETE error:", error);
        return NextResponse.json({ error: "Failed to cancel SIP" }, { status: 500 });
    }
}
