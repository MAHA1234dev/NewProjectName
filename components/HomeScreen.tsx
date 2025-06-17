import React, { useEffect } from "react";
import { Text, View } from "react-native";
import messaging from '@react-native-firebase/messaging';

function HomeScreen(): React.JSX.Element {
    console.log("HomeScreen");
    
    useEffect(() => {
        //Killed state: Notification tapped
        messaging().getInitialNotification().then(async remoteMessage => {
             console.log(remoteMessage, "remotemessage Homescreen");
            if (!remoteMessage) {
                return;
            }
            const { type }: any = remoteMessage?.data;
            switch (type) {
                case 'missedAlarms':
                    //  navigation.navigate('MissedAlarmScreen');
                    break;
                default:
                    break;
            }
        });
    }, []);

    return (
        <View>
            <Text>Home Screen</Text>
        </View>
    )
}

export default HomeScreen