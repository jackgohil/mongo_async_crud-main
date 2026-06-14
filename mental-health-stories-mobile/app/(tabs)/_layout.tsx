import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function TabsLayout() {
    return (
        <Tabs screenOptions={{
            tabBarActiveTintColor: '#6C63FF',
            tabBarInactiveTintColor: '#999',
            headerStyle: { backgroundColor: '#F5F3FF' },
            headerTitleStyle: { color: '#333', fontWeight: '700' },
        }}>
            <Tabs.Screen name="feed" options={{
                title: 'Feed',
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="book-open-outline" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name="featured" options={{
                title: 'Featured',
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="star-outline" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name="share" options={{
                title: 'Share',
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="plus-circle-outline" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name="profile" options={{
                title: 'Profile',
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="account-outline" size={size} color={color} />
                ),
            }} />
        </Tabs>
    );
}
