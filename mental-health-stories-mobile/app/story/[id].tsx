import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Chip, Divider, Snackbar, Text } from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { storiesAPI, wingsAPI } from '../../services/api';
import { Story } from '../../components/StoryCard';
import { WingButton } from '../../components/WingButton';
import { FeaturedBadge } from '../../components/FeaturedBadge';
import { useAuth } from '../../context/AuthContext';

export default function StoryDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { user } = useAuth();
    const [story, setStory] = useState<Story | null>(null);
    const [loading, setLoading] = useState(true);
    const [winged, setWinged] = useState(false);
    const [snack, setSnack] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const [storyRes, wingsRes] = await Promise.all([
                    storiesAPI.getOne(id),
                    wingsAPI.getMyWings(),
                ]);
                setStory(storyRes.data);
                const wingedIds = new Set(wingsRes.data.map((w: any) => w.story._id));
                setWinged(wingedIds.has(id));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const handleWing = async () => {
        if (!story) return;
        try {
            if (winged) {
                await wingsAPI.remove(story._id);
                setStory((s) => s ? { ...s, wingCount: s.wingCount - 1 } : s);
                setWinged(false);
                setSnack('Wing removed.');
            } else {
                await wingsAPI.give(story._id);
                setStory((s) => s ? { ...s, wingCount: s.wingCount + 1 } : s);
                setWinged(true);
                setSnack('🪽 You gave a wing!');
            }
        } catch (e: any) {
            if (e?.response?.status === 403) setSnack('You cannot wing your own story.');
            else if (e?.response?.status === 409) setSnack('Already winged.');
            else setSnack('Something went wrong.');
        }
    };

    if (loading) return <ActivityIndicator style={styles.loader} />;
    if (!story) return <Text style={styles.notFound}>Story not found.</Text>;

    const isOwn = !story.isAnonymous && story.author?.username === user?.username;
    const authorLabel = story.isAnonymous ? 'Anonymous' : (story.author?.username ?? 'Unknown');

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.header}>
                    {story.isFeatured && <FeaturedBadge />}
                    <Chip style={styles.chip} textStyle={styles.chipText}>{story.category}</Chip>
                </View>

                <Text variant="headlineMedium" style={styles.title}>{story.title}</Text>
                <Text variant="bodySmall" style={styles.author}>
                    by {authorLabel} · {new Date(story.createdAt).toLocaleDateString()}
                </Text>

                <Divider style={styles.divider} />

                <Text variant="bodyLarge" style={styles.content}>{story.content}</Text>
            </ScrollView>

            <View style={styles.footer}>
                <WingButton count={story.wingCount} winged={winged} onPress={handleWing} disabled={isOwn} />
                {isOwn && <Text variant="bodySmall" style={styles.ownNote}>This is your story</Text>}
            </View>

            <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={2000}>
                {snack}
            </Snackbar>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    scroll: { padding: 20, paddingBottom: 80 },
    loader: { flex: 1, marginTop: 48 },
    notFound: { textAlign: 'center', marginTop: 48, color: '#888' },
    header: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 12 },
    chip: { backgroundColor: '#EDE9FE' },
    chipText: { fontSize: 12, color: '#5B21B6' },
    title: { fontWeight: '800', marginBottom: 4, lineHeight: 32 },
    author: { color: '#888', marginBottom: 12 },
    divider: { marginBottom: 16 },
    content: { lineHeight: 26, color: '#333' },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: '#eee' },
    ownNote: { color: '#888' },
});
