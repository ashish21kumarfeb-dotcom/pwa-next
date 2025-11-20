import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const supabase = supabaseServer();

    const { endpoint, keys } = body;

    // Use upsert with explicit onConflict to avoid duplicate-key errors
    const { error } = await supabase
      .from("push_subscriptions")
      .upsert(
        {
          endpoint: endpoint,
          p256dh: keys.p256dh,
          auth: keys.auth
        },
        { onConflict: "endpoint" }
      );

    if (error) {
      // If the unique constraint still triggers, log and return a non-500 response
      console.log("save-subscription error", error);
      // If duplicate key (Postgres 23505) treat as OK (subscription already present)
      if (String(error.code) === "23505") {
        return NextResponse.json({ status: "ok", message: "subscription already exists" });
      }
      return NextResponse.json({ status: "error", error }, { status: 500 });
    }

    return NextResponse.json({ status: "ok" });
  } catch (err: any) {
    console.error("save-subscription exception", err);
    return NextResponse.json({ status: "error", message: String(err) }, { status: 500 });
  }
}
