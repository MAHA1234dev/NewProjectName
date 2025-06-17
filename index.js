/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';

// Register background handler
// messaging().setBackgroundMessageHandler(async remoteMessage => {
//   console.log('Message handled in the background!', remoteMessage);
// });

// Register background handler
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Message handled in the background!', remoteMessage.data);
  // Optional: Display notification in background or update badge
  const { title, body } = remoteMessage.data || { title: 'New Message', body: 'You have a new message.' };
  const data = remoteMessage.data;
  await notifee.displayNotification({
    title: title,
    body: body,
    data: data,
    android: {
      channelId: 'missedAlarm', // This MUST match the ID used in createNotificationChannels
      importance: AndroidImportance.HIGH,
      pressAction: {
        id: 'default',
        launchActivity: 'default',
      },
      // smallIcon: 'ic_stat_name', // Remember to set your small icon!
    },
    ios: {
      sound: 'default',
      badge: await notifee.getBadgeCount() + 1,
    }
  });
  await notifee.incrementBadgeCount();
});

AppRegistry.registerComponent(appName, () => App);
