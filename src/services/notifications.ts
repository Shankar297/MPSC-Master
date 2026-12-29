import { LocalNotifications } from '@capacitor/local-notifications';

export const NotificationService = {
  async initialize() {
    try {
      // 1. Request permissions
      const permStatus = await LocalNotifications.requestPermissions();
      if (permStatus.display !== 'granted') {
        console.warn('User denied notifications permissions');
        return;
      }

      // 2. Check if we need to send the Welcome Notification
      const hasWelcomed = localStorage.getItem('mpsc_welcomed');
      if (!hasWelcomed) {
        await LocalNotifications.schedule({
          notifications: [
            {
              title: "Welcome to MPSC Master!",
              body: "Your journey to cracking the MPSC exams starts here. Let's study!",
              id: 999,
              schedule: { at: new Date(Date.now() + 1000 * 5) }
            }
          ]
        });
        localStorage.setItem('mpsc_welcomed', 'true');
      }

      // 3. Schedule the 3 Daily Notifications
      // First, cancel any existing ones so we don't duplicate
      await LocalNotifications.cancel({ notifications: [{ id: 1 }, { id: 2 }, { id: 3 }] });

      await LocalNotifications.schedule({
        notifications: [
          {
            title: "Morning Revision 🌅",
            body: "Time for your morning revision! Start your day strong.",
            id: 1,
            schedule: {
              on: { hour: 8, minute: 0 },
              allowWhileIdle: true
            }
          },
          {
            title: "Afternoon Momentum ☀️",
            body: "Keep up the momentum! Take a quick quiz to stay sharp.",
            id: 2,
            schedule: {
              on: { hour: 14, minute: 0 },
              allowWhileIdle: true
            }
          },
          {
            title: "Evening Review 🌙",
            body: "Review your daily progress before resting.",
            id: 3,
            schedule: {
              on: { hour: 20, minute: 0 },
              allowWhileIdle: true
            }
          }
        ]
      });

      console.log('Notifications scheduled successfully.');

    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  }
};
