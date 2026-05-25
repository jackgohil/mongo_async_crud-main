import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import * as Notifications from 'expo-notifications';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

const theme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: '#6C63FF',
        secondary: '#FFD700',
    },
};

function RootNavigator() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        if (loading) return;
        const inAuth = segments[0] === '(auth)';
        if (!user && !inAuth) router.replace('/(auth)/login');
        if (user && inAuth) router.replace('/(tabs)/feed');
    }, [user, loading]);

    useEffect(() => {
        const registerForPushNotifications = async () => {
            if (!user) return;
            const { status } = await Notifications.requestPermissionsAsync();
            if (status !== 'granted') return;
            const token = await Notifications.getExpoPushTokenAsync();
            const platform = Platform.OS; // 'ios' | 'android' | 'web'
            try {
                await profileAPI.registerPushToken(token.data, platform);
            } catch { /* ignore */ }
        };

        registerForPushNotifications();
    }, [user]);

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="story/[id]" options={{ headerShown: true, title: 'Story' }} />
        </Stack>
    );
}

export default function Layout() {
    return (
        <AuthProvider>
            <PaperProvider theme={theme}>
                <RootNavigator />
            </PaperProvider>
        </AuthProvider>
    );
}
