import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
    try {
        const token = await getToken({ req });
        if (!token?.sub) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
             return NextResponse.json({ error: "Missing verification parameters" }, { status: 400 });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET;
        if (!secret) throw new Error("Razorpay secret not configured");

        // Verify the signature
        const shasum = crypto.createHmac("sha256", secret);
        shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
        const digest = shasum.digest("hex");

        if (digest !== razorpay_signature) {
             // Invalid signature, mark transaction as failed if it exists
             await prisma.transaction.updateMany({
                 where: { razorpayOrderId: razorpay_order_id, userId: token.sub },
                 data: { status: "FAILED" }
             });
             return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
        }

        // If valid, find the transaction and update it
        const transaction = await prisma.transaction.findFirst({
            where: { razorpayOrderId: razorpay_order_id, userId: token.sub }
        });

        if (!transaction) {
            return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
        }

        if (transaction.status === "COMPLETED") {
             return NextResponse.json({ message: "Transaction already processed" });
        }

        // Update transaction & user balance atomically using a Prisma transaction
        await prisma.$transaction([
            prisma.transaction.update({
                where: { id: transaction.id },
                data: {
                    status: "COMPLETED",
                    razorpayPaymentId: razorpay_payment_id
                }
            }),
            prisma.user.update({
                where: { id: token.sub },
                data: {
                    balance: { increment: transaction.amount }
                }
            })
        ]);

        return NextResponse.json({ message: "Payment verified successfully" });

    } catch (error: any) {
        console.error("Wallet verify error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
