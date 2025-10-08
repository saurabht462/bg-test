import * as TaskManager from 'expo-task-manager';
import { database } from './db';

export const LOCATION_TASK = 'background-location-task';

TaskManager.defineTask(LOCATION_TASK, ({ data, error }: any) => {
    if (error) {
        console.error('[Background Task] Error:', error);
        return;
    }

    if (data && data.locations?.length) {
        const location = data.locations[0];
        database.insertLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude,
            accuracy: location.coords.accuracy,
            speed: location.coords.speed,
            heading: location.coords.heading,
            timestamp: new Date(location.timestamp).toISOString(),
        });
        console.log('[Background Task] Location saved:', location.coords.latitude, location.coords.longitude);
    }
});
