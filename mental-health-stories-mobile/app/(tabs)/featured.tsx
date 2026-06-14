import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Banner, Text } from 'react-native-paper';
import { storiesAPI, wingsAPI } from '../../services/api';
import { StoryCard, Story } from '../../components/StoryCard';
import { useAuth } from '../../context/AuthContext';

export default function FeaturedScreen() {
    const { user } = useAuth();
    const [stories, setStories] = useState<Story[]>([]);
    const [myWingedIds, setMyWingedIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);
    const [isLastWeek, setIsLastWeek] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const [featuredRes, wingsRes] = await Promise.all([
                    storiesAPI.getFeatured(),
                    wingsAPI.getMyWings(),
                ]);
                setStories(featuredRes.data.stories);
                setIsLastWeek(featuredRes.data.isLastWeekOfMonth);
                setMyWingedIds(new Set(wingsRes.data.map((w: any) => w.story._id)));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleWingChange = (storyId: string, delta: number) => {
        setStories((prev) => prev.map((s) => s._id === storyId ? { ...s, wingCount: s.wingCount + delta } : s));
        setMyWingedIds((prev) => {
            const next = new Set(prev);
            if (delta > 0) next.add(storyId); else next.delete(storyId);
            return next;
        });
    };

    return (
        <View style={styles.container}>
            {isLastWeek && (
                <Banner visible actions={[]} icon="star">
                    This month's top stories are now featured! Read and give wings to the ones that inspire you.
                </Banner>
            )}
            {loading ? (
                <ActivityIndicator style={{ marginTop: 48 }} />
            ) : (
                <FlatList
                    data={stories}
                    keyExtractor={(item) => item._id}
                    ListHeaderComponent={
                        <View>
                            <Text variant="headlineSmall" style={styles.heading}>⭐ Featured Stories</Text>
                            <Text variant="bodySmall" style={styles.sub}>
                                The most inspiring stories of the month, selected by the community.
                            </Text>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <StoryCard
                            story={item}
                            myWingedIds={myWingedIds}
                            currentUsername={user?.username}
                            onWingChange={handleWingChange}
                        />
                    )}
                    ListEmptyComponent={
                        <Text style={styles.empty}>
                            No featured stories yet this month.{'\n'}Stories with the most wings get featured during the last week of the month!
                        </Text>
                    }
                    contentContainerStyle={styles.list}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    heading: { fontWeight: '700', marginHorizontal: 16, marginTop: 16, marginBottom: 4 },
    sub: { color: '#888', marginHorizontal: 16, marginBottom: 12 },
    list: { paddingBottom: 24 },
    empty: { textAlign: 'center', color: '#888', marginTop: 48, marginHorizontal: 32, lineHeight: 22 },
});
