import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Chip, Text } from 'react-native-paper';
import { storiesAPI, wingsAPI } from '../../services/api';
import { StoryCard, Story } from '../../components/StoryCard';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['All', 'anxiety', 'depression', 'trauma', 'grief', 'relationships', 'addiction', 'other'];

export default function FeedScreen() {
    const { user } = useAuth();
    const [stories, setStories] = useState<Story[]>([]);
    const [myWingedIds, setMyWingedIds] = useState<Set<string>>(new Set());
    const [category, setCategory] = useState('All');
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchWings = async () => {
        try {
            const { data } = await wingsAPI.getMyWings();
            setMyWingedIds(new Set(data.map((w: any) => w.story._id)));
        } catch { /* ignore */ }
    };

    const fetchStories = useCallback(async (cat: string, p: number) => {
        setLoading(true);
        try {
            const params: any = { page: p, limit: 10 };
            if (cat !== 'All') params.category = cat;
            const { data } = await storiesAPI.getAll(params);
            setStories(p === 1 ? data.stories : (prev) => [...prev, ...data.stories]);
            setTotal(data.total);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchWings();
        fetchStories(category, 1);
        setPage(1);
    }, [category]);

    const handleWingChange = (storyId: string, delta: number) => {
        setStories((prev) => prev.map((s) => s._id === storyId ? { ...s, wingCount: s.wingCount + delta } : s));
        setMyWingedIds((prev) => {
            const next = new Set(prev);
            if (delta > 0) next.add(storyId); else next.delete(storyId);
            return next;
        });
    };

    const loadMore = () => {
        if (stories.length < total && !loading) {
            const next = page + 1;
            setPage(next);
            fetchStories(category, next);
        }
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={stories}
                keyExtractor={(item) => item._id}
                ListHeaderComponent={
                    <View>
                        <Text variant="headlineSmall" style={styles.heading}>Community Stories</Text>
                        <FlatList
                            horizontal
                            data={CATEGORIES}
                            keyExtractor={(c) => c}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.filters}
                            renderItem={({ item: cat }) => (
                                <Chip
                                    selected={category === cat}
                                    onPress={() => setCategory(cat)}
                                    style={[styles.chip, category === cat && styles.chipActive]}
                                    textStyle={category === cat ? styles.chipTextActive : undefined}
                                >
                                    {cat}
                                </Chip>
                            )}
                        />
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
                onEndReached={loadMore}
                onEndReachedThreshold={0.4}
                ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 16 }} /> : null}
                ListEmptyComponent={!loading ? <Text style={styles.empty}>No stories yet. Be the first to share!</Text> : null}
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    heading: { fontWeight: '700', marginHorizontal: 16, marginTop: 16, marginBottom: 8 },
    filters: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
    chip: { backgroundColor: '#EDE9FE' },
    chipActive: { backgroundColor: '#6C63FF' },
    chipTextActive: { color: '#fff' },
    list: { paddingBottom: 24 },
    empty: { textAlign: 'center', color: '#888', marginTop: 48 },
});
