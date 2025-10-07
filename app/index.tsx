import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import React, { useEffect, useState } from 'react';
import { Button, ScrollView, Text, View } from 'react-native';

const LOCATION_TASK = 'background-location-task';

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }: any) => {
    if (error) {
        console.error(error);
        return;
    }
    if (data) {
        const { locations } = data;
        const location = locations[0];
        const newLocation = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            speed: location.coords.speed,
            timestamp: new Date(location.timestamp).toISOString(),
        };
        const stored = (await AsyncStorage.getItem('locations')) || '[]';
        const arr = JSON.parse(stored);
        arr.push(newLocation);
        await AsyncStorage.setItem('locations', JSON.stringify(arr));
        console.log('[BACKGROUND]', newLocation);
    }
});

export default function App() {
    const [locations, setLocations] = useState<any[]>([]);

    useEffect(() => {
        (async () => {
            const { status: foreground } = await Location.requestForegroundPermissionsAsync();
            if (foreground === 'granted') {
                const { status: background } = await Location.requestBackgroundPermissionsAsync();
                if (background === 'granted') {
                    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
                        accuracy: Location.Accuracy.BestForNavigation,
                        distanceInterval: 0,
                        timeInterval: 1000,
                        showsBackgroundLocationIndicator: true,
                        foregroundService: {
                            notificationTitle: 'Location Active',
                            notificationBody: 'Tracking your location',
                        },
                    });
                }
            }

            const stored = (await AsyncStorage.getItem('locations')) || '[]';
            setLocations(JSON.parse(stored));

            const interval = setInterval(async () => {
                const stored = (await AsyncStorage.getItem('locations')) || '[]';
                setLocations(JSON.parse(stored));
            }, 2000);

            return () => clearInterval(interval);
        })();
    }, []);

    const clearLocations = async () => {
        await AsyncStorage.removeItem('locations');
        setLocations([]);
    };

    return (
        <View style={{ flex: 1, padding: 20, paddingTop: 50 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 10 }}>
                Background Location Test (Expo)
            </Text>
            <Button title="Clear Locations" onPress={clearLocations} />
            <ScrollView style={{ marginTop: 20 }}>
                {locations.map((loc, idx) => (
                    <Text key={idx} style={{ marginBottom: 5 }}>
                        {idx + 1}. Lat: {loc.latitude.toFixed(5)}, Lon: {loc.longitude.toFixed(5)}, Speed: {loc.speed || 0} m/s
                    </Text>
                ))}
            </ScrollView>
        </View>
    );
}
