import { database, LocationRecord } from '@/service/db';
import { requestPermissions, startTracking, stopTracking } from '@/service/locationService';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, Text, View } from 'react-native';

export default function App() {
    const [locations, setLocations] = useState<LocationRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [tracking, setTracking] = useState(false);

    useEffect(() => {
        let interval: NodeJS.Timeout;

        (async () => {
            try {
                const granted = await requestPermissions();
                if (!granted) {
                    Alert.alert('Permission Required', 'Enable location permissions in Settings.');
                    return;
                }

                await startTracking();
                setTracking(true);

                interval = setInterval(() => setLocations(database.getLocations()), 2000);
            } catch (err) {
                console.error(err);
                Alert.alert('Error', String(err));
            } finally {
                setLoading(false);
            }
        })();

        return () => {
            if (interval) clearInterval(interval);
        };
    }, []);

    const handleStop = async () => {
        await stopTracking();
        setTracking(false);
    };

    const handleStart = async () => {
        await startTracking();
        setTracking(true);
    };

    const handleClear = () => {
        database.clearLocations();
        setLocations([]);
    };

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
                <Text>Initializing...</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, padding: 20, paddingTop: 50, backgroundColor: '#f5f5f5' }}>
            <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 10 }}>Location Tracker</Text>

            <View style={{ marginBottom: 15 }}>
                <Text>Status: {tracking ? 'Tracking' : 'Stopped'}</Text>
                <Text>Total Locations: {locations.length}</Text>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
                {tracking ? (
                    <Button title="Stop Tracking" onPress={handleStop} color="#f44336" />
                ) : (
                    <Button title="Start Tracking" onPress={handleStart} color="#4caf50" />
                )}
                <Button title="Clear All" onPress={handleClear} color="#ff9800" />
            </View>

            <ScrollView>
                {locations.map((loc) => (
                    <View key={loc.id} style={{ padding: 10, backgroundColor: '#fff', marginBottom: 8, borderRadius: 6 }}>
                        <Text>#{loc.id} - {new Date(loc.timestamp).toLocaleTimeString()}</Text>
                        <Text>{loc.latitude.toFixed(6)}, {loc.longitude.toFixed(6)}</Text>
                        <Text>{((loc.speed || 0) * 3.6).toFixed(1)} km/h</Text>
                        {loc.accuracy && <Text>🎯 ±{loc.accuracy.toFixed(1)} m</Text>}
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}
