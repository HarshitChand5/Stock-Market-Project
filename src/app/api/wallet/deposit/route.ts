import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { amount } = await req.json();

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        // Verify user exists (important after DB reset)
        const userExists = await prisma.user.findUnique({
            where: { id: token.sub as string }
        });

        if (!userExists) {
            return NextResponse.json({ error: "Account not found. Your database was reset. Please Sign Out and Register again." }, { status: 404 });
        }

        // We check if Razorpay is configured
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
             console.log("Razorpay keys not configured. Proceeding with mock deposit.");
             
             // Mock transaction
             const mockTransaction = await prisma.$transaction(async (tx) => {
                 const newTx = await tx.transaction.create({
                     data: {
                         userId: token.sub as string,
                         type: "DEPOSIT",
                         amount: amount,
                         status: "COMPLETED",
                         razorpayOrderId: `mock_order_${Date.now()}` // Fake order ID
                     }
                 });
                 
                 await tx.user.update({
                     where: { id: token.sub as string },
                     data: { balance: { increment: amount } }
                 });

                 return newTx;
             });

             return NextResponse.json({ 
                 mocked: true, 
                 message: "Mock deposit successful",
                 amount,
                 transactionId: mockTransaction.id
             });
        }

        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        // Razorpay expects amount in paise (1 INR = 100 paise)
        const orderOptions = {
            amount: amount * 100, 
            currency: "INR",
            receipt: `rcpt_${Date.now()}_${token.sub.slice(0, 5)}`
        };

        const order = await razorpay.orders.create(orderOptions);

        // Record pending transaction in our local DB
        const transaction = await prisma.transaction.create({
            data: {
                userId: token.sub,
                type: "DEPOSIT",
                amount: amount,
                status: "PENDING",
                razorpayOrderId: order.id
            }
        });

        return NextResponse.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            transactionId: transaction.id
        });

    } catch (error: any) {
        console.error("Wallet deposit error:", error);
        return NextResponse.json({ error: error.message || "Failed to create order" }, { status: 500 });
    }
}
