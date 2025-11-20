"use client";

import { registerSW } from "@/utils/register-sw";
import { subscribeUser } from "@/utils/subscribe";

export default function Home() {
  const handleSubscribe = async () => {
    try {
      await registerSW();
      const subscription = await subscribeUser();

      if (subscription) {
        const body =
          (subscription as any).toJSON
            ? (subscription as any).toJSON()
            : subscription;

        const res = await fetch("/api/save-subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        if (!res.ok) console.error("Failed saving subscription", await res.text());

        alert("Subscribed and saved");
      } else {
        alert("No subscription created");
      }
    } catch (err) {
      console.error("subscribe error", err);
      alert("Subscription failed (see console)");
    }
  };

  const sendNotification = async () => {
    try {
      const res = await fetch("/api/send-notification", { method: "POST" });

      const contentType = res.headers.get("content-type") || "";
      let body: any = null;

      if (contentType.includes("application/json")) {
        try {
          body = await res.json();
        } catch {
          body = { error: "Invalid JSON response" };
        }
      } else {
        body = await res.text();
      }

      if (!res.ok) {
        console.error("send-notification failed", res.status, body);
        alert("Send failed: " + (body?.error || body || res.status));
        return;
      }
    } catch (err) {
      console.error("send-notification error", err);
      alert("Send failed (see console)");
    }
  };

  return (
    <main className="min-h-screen bg-gray-100">
      
      {/* Header */}
      <header className="w-full bg-blue-600 text-white py-4 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center px-6">
          <img
            src="/icons/icon192x192.png"
            alt="App Logo"
            className="w-10 h-10 mr-3"
          />
          <h1 className="text-xl font-semibold">My First Next.js PWA</h1>
        </div>
      </header>

      {/* Main Section */}
      <section className="flex flex-col items-center justify-center min-h-[85vh] px-6">

        {/* Card */}
        <div className="bg-white shadow-lg rounded-2xl p-10 max-w-xl w-full text-center">

          {/* Large Logo */}
          <img
            src="/icons/icon192x192.png"
            alt="App Logo"
            className="w-24 h-24 mx-auto mb-4"
          />

          {/* Title */}
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            🚀 PWA Push Notifications
          </h2>

          {/* Subtitle */}
          <p className="text-gray-600 mb-8">
            Subscribe to push notifications and test real-time alerts with your PWA.
          </p>

          {/* Buttons */}
          <div className="flex flex-col space-y-4">
            <button
              onClick={handleSubscribe}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition transform hover:scale-105"
            >
              Enable Push Notifications
            </button>

            <button
              onClick={sendNotification}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-md transition transform hover:scale-105"
            >
              Send Test Notification
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
