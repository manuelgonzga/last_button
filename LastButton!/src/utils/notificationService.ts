import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Handle notification behavior when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#D4AF37',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const alreadyPrompted = await AsyncStorage.getItem('hasPromptedNotifications');
      if (alreadyPrompted) return;
      const { status } = await Notifications.requestPermissionsAsync();
      await AsyncStorage.setItem('hasPromptedNotifications', 'true');
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return;
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
}

export async function scheduleDailyReminders(hasPressedToday: boolean) {
  // First, cancel all previously scheduled notifications to avoid duplicates or misfires
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Schedule for the next 60 days (approx limit for iOS, acts as "forever" since we reschedule on every app open)
  const daysToSchedule = 60;
  
  for (let i = 0; i < daysToSchedule; i++) {
    // If they already pressed today, skip scheduling the reminder for today (i = 0)
    if (i === 0 && hasPressedToday) {
      continue;
    }

    const triggerDate = new Date();
    triggerDate.setDate(triggerDate.getDate() + i);
    triggerDate.setHours(21, 0, 0, 0); // 9:00 PM local time

    // If today's 9 PM has already passed and they haven't pressed, skip today to avoid immediate firing logic issues
    if (i === 0 && triggerDate.getTime() <= new Date().getTime()) {
        continue;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Last Button Reminder 🔴",
        body: "You haven't pressed the button today! Will you survive?",
        sound: true,
      },
      // Note: We avoid 'repeats: true' or specific calendar triggers that might require exact alarms.
      // This schedules a discrete timestamp trigger for each day.
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
  }
}
