export async function subscribeUser() {
  const sw = await navigator.serviceWorker.ready;

  // If a subscription already exists, return it. Browsers will throw
  // InvalidStateError when trying to subscribe with a different
  // applicationServerKey than the already-registered subscription.
  const existing = await sw.pushManager.getSubscription();

  if (existing) {
    return existing;
  }

  try {
    const subscription = await sw.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
      )
    });

    return subscription;
  } catch (err: any) {
    // If there's an existing subscription that was created with a different
    // VAPID key the browser requires us to unsubscribe first. Attempt that
    // then retry subscription once.
    if (
      err &&
      (err.name === "InvalidStateError" || err.message?.includes("different applicationServerKey"))
    ) {
      const existing2 = await sw.pushManager.getSubscription();
      if (existing2) {
        try {
          await existing2.unsubscribe();
        } catch (uErr) {
          // ignore unsubscribe errors and rethrow the original error below
        }

        // retry subscribe after unsubscribe
        const subscription = await sw.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(
            process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
          )
        });

        return subscription;
      }
    }

    throw err;
  }
}

// Convert VAPID key
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) output[i] = rawData.charCodeAt(i);

  return output;
}
