import { NextRequest } from "next/server";
import { withUser } from "@/lib/apiHelper";
import { db } from "@/db";
import { saveProfiles, transactions, userPreferences, users } from "@/db/schema";
import { eq, and, sql, desc } from "drizzle-orm";
import { GTA_RELEASE_DATE, getDaysRemaining } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const { userId, respond, valid } = await withUser(req);
  if (!valid) return respond({ error: "uid required" });

  const userRows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const profiles = await db.select().from(saveProfiles).where(eq(saveProfiles.userId, userId));
  let activeProfile = profiles.find((p) => p.isActive) ?? profiles[0];
  if (!activeProfile) {
    const ins = await db.insert(saveProfiles).values({ userId, name: "Save Slot 1", isActive: true }).returning();
    activeProfile = ins[0];
  }

  const balRes = await db.select({ total: sql<number>`COALESCE(SUM(${transactions.amount}), 0)` })
    .from(transactions).where(and(eq(transactions.profileId, activeProfile.id), eq(transactions.userId, userId)));
  const balance = Number(balRes[0]?.total ?? 0);

  const recentTxns = await db.select().from(transactions)
    .where(and(eq(transactions.profileId, activeProfile.id), eq(transactions.userId, userId)))
    .orderBy(desc(transactions.createdAt)).limit(10);

  const prefs = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
  let preferences = prefs[0];
  if (!preferences) {
    const ins = await db.insert(userPreferences).values({ userId, dailySavingsTarget: 100, totalTarget: 7499 }).returning();
    preferences = ins[0];
  }

  const daysRemaining = getDaysRemaining();
  const projectedTotal = balance + preferences.dailySavingsTarget * daysRemaining;
  const amountNeeded = Math.max(0, preferences.totalTarget - balance);
  const dailyNeeded = daysRemaining > 0 ? amountNeeded / daysRemaining : 0;

  return respond({
    user: { id: userId, name: userRows[0]?.name ?? "Player" },
    activeProfile, profiles, balance: Math.round(balance), recentTransactions: recentTxns, preferences,
    countdown: { releaseDate: GTA_RELEASE_DATE.toISOString(), daysRemaining },
    projections: {
      projectedTotal: Math.round(projectedTotal), amountNeeded: Math.round(amountNeeded),
      dailyNeeded: Math.round(dailyNeeded), weeklyNeeded: Math.round(dailyNeeded * 7),
      monthlyNeeded: Math.round(dailyNeeded * 30),
      willReachTarget: projectedTotal >= preferences.totalTarget,
      surplus: Math.round(projectedTotal - preferences.totalTarget),
    },
  });
}
