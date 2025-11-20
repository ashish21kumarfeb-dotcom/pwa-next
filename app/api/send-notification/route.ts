import webpush from "web-push";
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

webpush.setVapidDetails(
  process.env.VAPID_EMAIL!,
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

export async function POST() {
  try {
    const supabase = supabaseServer();

    const { data: subscriptions, error } = await supabase
      .from("push_subscriptions")
      .select("*");

    if (error) return NextResponse.json({ error }, { status: 500 });

    const payload = JSON.stringify({
      title: "Hello User",
      body: "This is a push notification!"
    });

    const subs = subscriptions || [];

    // Attach endpoint metadata so failures can be correlated to the subscription
    const sendPromises = subs.map((sub: any) => ({
      endpoint: sub.endpoint,
      promise: webpush.sendNotification(


        
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth
          }
        },
        payload
      )
    }));

    const results = await Promise.allSettled(sendPromises.map((s: any) => s.promise));

    const summary = results.map((r: any, i: number) => ({
      index: i,
      endpoint: sendPromises[i]?.endpoint,
      status: r.status,
      reason: r.status === "rejected" ? String((r as PromiseRejectedResult).reason?.message || (r as PromiseRejectedResult).reason) : undefined
    }));

    const failures = summary.filter((s: any) => s.status === "rejected");

    // Attempt to remove subscriptions that failed with endpoint-gone errors (410/404)
    const removalPatterns = /410|404|gone|unsubscribed|not.*found|permission denied/i;
    const endpointsToRemove = failures
      .filter((f: any) => removalPatterns.test(String(f.reason || "")))
      .map((f: any) => f.endpoint)
      .filter(Boolean);

    let deletedCount = 0;
    const deletedEndpoints: string[] = [];
    if (endpointsToRemove.length > 0) {
      try {
        const supabase = supabaseServer();
        const deleteResults = await Promise.all(
          endpointsToRemove.map(async (ep: string) => {
            // request deleted row(s) back with select()
            const res = await supabase.from("push_subscriptions").delete().eq("endpoint", ep).select();
            return res;
          })
        );

        // count successful deletes and gather deleted endpoints
        for (const r of deleteResults) {
          const d = (r as any).data;
          const err = (r as any).error;
          if (!err && Array.isArray(d) && d.length > 0) {
            deletedCount += d.length;
            // log deleted rows for auditing
            console.log("deleted subscriptions:", d);
            deletedEndpoints.push(...d.map((x: any) => x.endpoint));
          } else {
            console.warn("failed to delete endpoint", err || r);
          }
        }
      } catch (delErr) {
        console.error("error removing invalid endpoints", delErr);
      }
    }

    if (failures.length > 0) {
      return NextResponse.json({ message: "Some deliveries failed", failures, summary, removed: deletedCount, removedEndpoints: deletedEndpoints }, { status: 502 });
    }

    return NextResponse.json({ message: "Sent!", summary });
  } catch (err: any) {
    console.error("send-notification error", err);
    const message = err?.message || String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
