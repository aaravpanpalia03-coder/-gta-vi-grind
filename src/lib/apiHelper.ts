import { NextRequest, NextResponse } from "next/server";
import { getUser } from "./user";

/**
 * Extract uid from query string, ensure user exists, return userId + respond helper.
 */
export async function withUser(req: NextRequest) {
  const uid = new URL(req.url).searchParams.get("uid") || "";

  if (!uid) {
    return {
      userId: "",
      respond: (data: unknown, status = 400) => NextResponse.json(data, { status }),
      valid: false,
    };
  }

  const userId = await getUser(uid);

  return {
    userId,
    respond: (data: unknown, status = 200) => NextResponse.json(data, { status }),
    valid: true,
  };
}
