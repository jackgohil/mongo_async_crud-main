import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { AuthProvider, useAuth } from '../context/AuthContext';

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
