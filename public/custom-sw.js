// Required by next-pwa (injectManifest)
self.__WB_MANIFEST;

// Listen for push event
self.addEventListener("push", (event) => {
  let data = {};

  try {
    // Try parsing JSON payload
    data = event.data.json();
  } catch (err) {
    // Fallback if it's plain text
    data = { title: "Notification", body: event.data?.text() };
  }

  const title = data.title || "No Title Provided";
  const options = {
    body: data.body || "No body",
    icon: "/icons/icon192x192.png",
    badge: "/icons/icon192x192.png",
  };

  event.waitUntil(self.registration.showNotification(title, options));
});
