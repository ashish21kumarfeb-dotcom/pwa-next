import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export async function POST() {
  try {
    const supabase = supabaseServer();

    // delete all rows from push_subscriptions table
    const { error } = await supabase.from("push_subscriptions").delete().neq("endpoint", "");

    if (error) return NextResponse.json({ error }, { status: 500 });

    return NextResponse.json({ message: "All subscriptions cleared" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
