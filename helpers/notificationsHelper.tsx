import React, { useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import axios from 'axios';
// import { navigate } from './AppNavigation'

export const channelId = 'missedAlarm';
export const channelName = 'Missed Alarms';

const showForegroundNotification = async (message: any) => {
    if (!message || !message?.notification) {
        return;
    }
    const { title, body } = message.notification;
    const { type } = message?.data;

    let obj = {
        title,
        body,
        android: {
            channelId: channelId, //pass the same channel id for which channel is created
            importance: AndroidImportance.HIGH,
            pressAction: {
                id: 'default',
            },
        },
        data: {}
    };
    if (type) {
        //if type exist, pass it to the notification object
        obj.data = { type };
    }
    notifee.displayNotification(obj);
};

export const setNotificationsHandler = async () => {
    console.log("Notifiaction handler");
    let granted = await checkNotificationPermissionStatus();
    if (!granted) {
        return;
    }
    console.log(granted, "grmnated Notification");
    try {
        await messaging().registerDeviceForRemoteMessages();
        const token = await messaging().getToken();
        if (token) {
            console.log(token, "token ");
            axios.post('http://localhost:8000/api/register-fcm-token', { token: token }).then((res) => {
                console.log(res, "res res");
            }).catch((err) => {
                console.log(err, "Errororrrporor");
            })
        } else {
            console.log("Token bnot required");
        }
    } catch (error) {
        console.error("Error getting FCM token:", error);
    }

    messaging().onTokenRefresh(async token => {
        //call api and pass the token
        // passTokenToBackend(token);
    });

    if (Platform.OS === "android") {
        const isCreated = await notifee.isChannelCreated(channelId); // <-- AWAIT this check
        console.log(`Channel '${channelId}' exists: ${isCreated}`);

        if (!isCreated) {
            await notifee.createChannel({ // <-- AWAIT this creation
                id: channelId,
                name: channelName,
                importance: AndroidImportance.HIGH, // Essential for pop-ups
                sound: 'default',
                // Add any other desired channel properties (e.g., vibration, lights)
            });
            console.log(`Channel '${channelId}' created successfully.`);
        }
    }
    // await notifee.isChannelCreated(channelId).then(isCreated => {
    //     console.log(isCreated, channelId, "iscreated");
    //     if (!isCreated) {
    //         notifee.createChannel({
    //             id: channelId,
    //             name: channelName,
    //             importance: AndroidImportance.HIGH,
    //             sound: 'default',
    //         });
    //     }
    // });

    notifee.onForegroundEvent(({ type, detail }) => {
        switch (type) {
            case EventType.DISMISSED: {
                //User dismiss notification that received in foreground
                console.log('Notification dismissed');
                break;
            }
            case EventType.PRESS: {
                console.log('Notification pressed');
                const { type }: any = detail?.notification?.data;
                switch (type) {
                    case 'missedAlarams':
                        // navigate("MissedAlarms")
                        break;
                    default:
                        break;
                }
                break;
            }
        }
    });

    messaging().onMessage(showForegroundNotification);
    messaging().onNotificationOpenedApp(remoteMessage => {
        console.log(remoteMessage, 'Background state: Notification tapped:');
        // if (remoteMessage?.notification?.data) {
        // const { type } = remoteMessage?.notification?.data || {};
        // switch (type) {
        //     case 'missedAlarms':
        //         // navigate("MissedAlarms")
        //         break;
        //     default:
        //         break;
        // }
        // }
    });
};

export const checkNotificationPermissionStatus = (): Promise<boolean> => {
    return new Promise(async (resolve, reject) => {
        return messaging()
            .hasPermission()
            .then(enabled => {
                let granted =
                    enabled === messaging.AuthorizationStatus.AUTHORIZED ||
                    enabled === messaging.AuthorizationStatus.PROVISIONAL;
                return resolve(granted);
            })
            .catch(error => reject(error));
    });
};