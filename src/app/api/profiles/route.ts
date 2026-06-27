import { NextRequest } from "next/server";
import { withUser } from "@/lib/apiHelper";
import { db } from "@/db";
import { saveProfiles } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });
  const profiles = await db.select().from(saveProfiles).where(eq(saveProfiles.userId, userId));
  return respond({ profiles });
}

export async function POST(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });
  const { name } = await req.json();
  if (!name || !name.trim()) return respond({ error: "Name required" }, 400);
  const existing = await db.select().from(saveProfiles).where(eq(saveProfiles.userId, userId));
  if (existing.length >= 5) return respond({ error: "Max 5 slots" }, 400);
  const ins = await db.insert(saveProfiles).values({ userId, name: name.trim(), isActive: existing.length === 0 }).returning();
  return respond({ profile: ins[0] });
}

export async function PUT(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });
  const { profileId } = await req.json();
  if (!profileId) return respond({ error: "profileId required" }, 400);
  await db.update(saveProfiles).set({ isActive: false }).where(eq(saveProfiles.userId, userId));
  await db.update(saveProfiles).set({ isActive: true }).where(and(eq(saveProfiles.id, parseInt(profileId)), eq(saveProfiles.userId, userId)));
  return respond({ success: true });
}

export async function DELETE(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });
  const profileId = new URL(req.url).searchParams.get("profileId");
  if (!profileId) return respond({ error: "profileId required" }, 400);
  const all = await db.select().from(saveProfiles).where(eq(saveProfiles.userId, userId));
  if (all.length <= 1) return respond({ error: "Can't delete last slot" }, 400);
  await db.delete(saveProfiles).where(and(eq(saveProfiles.id, parseInt(profileId)), eq(saveProfiles.userId, userId)));
  const remaining = await db.select().from(saveProfiles).where(eq(saveProfiles.userId, userId));
  if (remaining.length > 0 && !remaining.some((p) => p.isActive)) {
    await db.update(saveProfiles).set({ isActive: true }).where(eq(saveProfiles.id, remaining[0].id));
  }
  return respond({ success: true });
}
