// 1. Listen for the push event sent from your backend server
self.addEventListener('push', (event) => {
  let data = { title: 'Todo Reminder', body: 'You have a task due!' };

  // Parse incoming JSON data safely if your server sent a payload
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      console.error('Failed to parse push event data as JSON:', e);
      // Fallback if data is raw text instead of structured JSON
      data = { title: 'Todo Reminder', body: event.data.text() };
    }
  }

  const options = {
    body: data.body,
    icon: '/icon-192.png',       // Matches your static assets
    badge: '/icon-192.png',      // Monochrome icon for Android status bars
    vibrate: [100, 50, 100],     // Vibration pattern [vibrate, pause, vibrate]
    data: {
      url: data.url || '/'       // Fallback redirect route if no deep-link is provided
    }
  };

  // Keep the service worker alive until the OS displays the notification banner
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// 2. Direct the user back to the app when they tap the native banner
self.addEventListener('notificationclick', (event) => {
  event.notification.close(); // Immediately dismiss the notification banner

  const targetUrl = event.notification.data.url;

  event.waitUntil(
    // Query all open browser windows/tabs of your PWA
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // If a tab is already open, focus it and redirect it to the task
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus().then(() => client.navigate(targetUrl));
        }
      }
      // If the app was completely closed, spin up a brand new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
