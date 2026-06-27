import { NextRequest } from "next/server";
import { withUser } from "@/lib/apiHelper";
import { db } from "@/db";
import { transactions, saveProfiles } from "@/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });

  // Get user's active profile
  const profiles = await db.select().from(saveProfiles).where(eq(saveProfiles.userId, userId));
  const active = profiles.find((p) => p.isActive) ?? profiles[0];
  if (!active) return respond({ transactions: [] });

  const txns = await db.select().from(transactions)
    .where(and(eq(transactions.profileId, active.id), eq(transactions.userId, userId)))
    .orderBy(desc(transactions.createdAt));

  return respond({ transactions: txns });
}

export async function POST(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });

  let body;
  try { body = await req.json(); } catch { return respond({ error: "Invalid request" }, 400); }

  const { amount, type, note } = body;
  const numAmount = typeof amount === "number" ? amount : parseFloat(String(amount || ""));

  if (!type || isNaN(numAmount) || numAmount <= 0) return respond({ error: "Amount and type required" }, 400);
  if (type !== "deposit" && type !== "withdrawal") return respond({ error: "Invalid type" }, 400);

  // Always use the user's active profile - no profileId needed from client
  const profiles = await db.select().from(saveProfiles).where(eq(saveProfiles.userId, userId));
  let profile = profiles.find((p) => p.isActive) ?? profiles[0];
  if (!profile) {
    const ins = await db.insert(saveProfiles).values({ userId, name: "Save Slot 1", isActive: true }).returning();
    profile = ins[0];
  }

  if (type === "withdrawal") {
    const balRes = await db.select({ total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)` })
      .from(transactions).where(and(eq(transactions.profileId, profile.id), eq(transactions.userId, userId)));
    const bal = Number(balRes[0]?.total ?? 0);
    if (numAmount > bal) return respond({ error: `Insufficient balance! You have ₹${Math.round(bal)}` }, 400);
  }

  const ins = await db.insert(transactions).values({
    profileId: profile.id, userId,
    amount: type === "withdrawal" ? -numAmount : numAmount,
    type, note: note || null,
  }).returning();

  return respond({ transaction: ins[0] });
}
