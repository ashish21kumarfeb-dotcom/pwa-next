import { NextResponse } from "next/server";
import { getSubscriptions } from "../push-store";

export async function GET() {
  const subs = getSubscriptions();
  return NextResponse.json({ count: subs.length, subscriptions: subs });
}
