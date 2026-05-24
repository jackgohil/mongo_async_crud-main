import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Text } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { storiesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Story } from '../../components/StoryCard';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [myStories, setMyStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await storiesAPI.getAll({ limit: 50 });
                // Client-side filter for own stories (non-anonymous authored by me)
                const mine = data.stories.filter(
                    (s: Story) => !s.isAnonymous && s.author?.username === user?.username
                );
                setMyStories(mine);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleLogout = async () => {
        await logout();
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={myStories}
                keyExtractor={(item) => item._id}
                ListHeaderComponent={
                    <View>
                        <View style={styles.hero}>
                            <Text style={styles.avatar}>🪽</Text>
                            <Text variant="headlineMedium" style={styles.username}>{user?.username}</Text>
                            <View style={styles.stats}>
                                <View style={styles.stat}>
                                    <Text style={styles.statNum}>{user?.storiesShared ?? 0}</Text>
                                    <Text style={styles.statLabel}>Stories Shared</Text>
                                </View>
                                <View style={styles.divider} />
                                <View style={styles.stat}>
                                    <Text style={styles.statNum}>{user?.wingsEarned ?? 0}</Text>
                                    <Text style={styles.statLabel}>Wings Earned</Text>
                                </View>
                            </View>
                        </View>
                        <Text variant="titleMedium" style={styles.sectionTitle}>My Stories</Text>
                    </View>
                }
                renderItem={({ item }) => (
                    <Card style={styles.card} onPress={() => router.push(`/story/${item._id}`)}>
                        <Card.Content>
                            <Text variant="titleSmall" style={styles.storyTitle}>{item.title}</Text>
                            <Text variant="bodySmall" style={styles.meta}>{item.category} · 🪽 {item.wingCount}</Text>
                        </Card.Content>
                    </Card>
                )}
                ListEmptyComponent={
                    !loading ? (
                        <Text style={styles.empty}>You haven't shared any non-anonymous stories yet.</Text>
                    ) : null
                }
                ListFooterComponent={
                    loading ? <ActivityIndicator style={{ margin: 16 }} /> : (
                        <Button
                            mode="outlined"
                            onPress={handleLogout}
                            style={styles.logoutBtn}
                            textColor="#e11d48"
                        >
                            Log Out
                        </Button>
                    )
                }
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    hero: { alignItems: 'center', paddingVertical: 32, backgroundColor: '#6C63FF', marginBottom: 16 },
    avatar: { fontSize: 56, marginBottom: 8 },
    username: { color: '#fff', fontWeight: '700', marginBottom: 16 },
    stats: { flexDirection: 'row', alignItems: 'center', gap: 24 },
    stat: { alignItems: 'center' },
    statNum: { fontSize: 28, fontWeight: '800', color: '#fff' },
    statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
    divider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.4)' },
    sectionTitle: { fontWeight: '700', marginHorizontal: 16, marginBottom: 8 },
    card: { marginHorizontal: 16, marginVertical: 6, borderRadius: 10 },
    storyTitle: { fontWeight: '600', marginBottom: 4 },
    meta: { color: '#888' },
    empty: { textAlign: 'center', color: '#888', marginTop: 24, marginHorizontal: 32 },
    list: { paddingBottom: 32 },
    logoutBtn: { margin: 24, borderColor: '#e11d48' },
});
