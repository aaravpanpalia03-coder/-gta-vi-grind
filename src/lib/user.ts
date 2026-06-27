import { db } from "@/db";
import { users, saveProfiles, userPreferences } from "@/db/schema";
import { eq } from "drizzle-orm";

/**
 * Gets user from ?uid= query param. Creates if not exists.
 */
export async function getUser(uid: string): Promise<string> {
  if (!uid || uid.trim().length === 0) {
    throw new Error("No uid");
  }

  const rows = await db.select().from(users).where(eq(users.id, uid)).limit(1);
  if (rows.length > 0) return uid;

  // Create new user
  await db.insert(users).values({ id: uid, name: "Player" });
  await db.insert(saveProfiles).values({ userId: uid, name: "Save Slot 1", isActive: true });
  await db.insert(userPreferences).values({ userId: uid, dailySavingsTarget: 100, totalTarget: 7499 });
  return uid;
}
