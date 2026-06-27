import { NextRequest } from "next/server";
import { withUser } from "@/lib/apiHelper";
import { db } from "@/db";
import { userPreferences } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });
  const prefs = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  if (prefs.length === 0) {
    const ins = await db.insert(userPreferences).values({ userId, dailySavingsTarget: 100, totalTarget: 7499 }).returning();
    return respond({ preferences: ins[0] });
  }
  return respond({ preferences: prefs[0] });
}

export async function PUT(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });
  const body = await req.json();
  const upd: Record<string, unknown> = {};
  if (body.dailySavingsTarget !== undefined) upd.dailySavingsTarget = parseFloat(body.dailySavingsTarget);
  if (body.totalTarget !== undefined) upd.totalTarget = parseFloat(body.totalTarget);
  if (body.reminderEnabled !== undefined) upd.reminderEnabled = body.reminderEnabled;
  if (body.reminderTime !== undefined) upd.reminderTime = body.reminderTime;

  const existing = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  if (existing.length === 0) {
    const ins = await db.insert(userPreferences).values({ userId, dailySavingsTarget: parseFloat(body.dailySavingsTarget) || 100, totalTarget: parseFloat(body.totalTarget) || 7499, reminderEnabled: body.reminderEnabled ?? true, reminderTime: body.reminderTime ?? "09:00" }).returning();
    return respond({ preferences: ins[0] });
  }
  const updated = await db.update(userPreferences).set(upd).where(eq(userPreferences.userId, userId)).returning();
  return respond({ preferences: updated[0] });
}
