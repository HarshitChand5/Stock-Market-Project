import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

// Helper to check admin
const checkAdmin = async (req: NextRequest) => {
    const token = await getToken({ req });
    if (!token || token.role !== "ADMIN") {
        return false;
    }
    return true;
};

export async function GET(req: NextRequest) {
    try {
        if (!(await checkAdmin(req))) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true }
        });
        
        return NextResponse.json({ users });
    } catch (error) {
        console.error("Admin Users GET error:", error);
        return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest) {
    try {
        if (!(await checkAdmin(req))) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { id, role } = body;

        if (!id || !role) {
            return NextResponse.json({ error: "ID and role are required" }, { status: 400 });
        }

        if (role !== "ADMIN" && role !== "USER") {
            return NextResponse.json({ error: "Invalid role" }, { status: 400 });
        }

        const result = await prisma.user.updateMany({
            where: { id },
            data: { role }
        });
        
        if (result.count > 0) {
            return NextResponse.json({ message: "Role updated" });
        } else {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
    } catch (error) {
        console.error("Admin Users PATCH error:", error);
        return NextResponse.json({ error: "Failed to update user role" }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        if (!(await checkAdmin(req))) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "User ID is required" }, { status: 400 });
        }

        const result = await prisma.user.deleteMany({
            where: { id }
        });
        
        if (result.count > 0) {
            return NextResponse.json({ message: "User deleted" });
        } else {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
    } catch (error) {
        console.error("Admin Users DELETE error:", error);
        return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
    }
}
