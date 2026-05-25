import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, View } from 'react-native';
import {
    ActivityIndicator,
    Chip,
    Divider,
    IconButton,
    Snackbar,
    Text,
    TextInput,
} from 'react-native-paper';
import { useLocalSearchParams } from 'expo-router';
import { commentsAPI, reportsAPI, storiesAPI, wingsAPI } from '../../services/api';
import { Story } from '../../components/StoryCard';
import { WingButton } from '../../components/WingButton';
import { FeaturedBadge } from '../../components/FeaturedBadge';
import { useAuth } from '../../context/AuthContext';

interface Comment {
    _id: string;
    content: string;
    isAnonymous: boolean;
    author?: { username: string };
    createdAt: string;
}

export default function StoryDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { user } = useAuth();
    const [story, setStory] = useState<Story | null>(null);
    const [loading, setLoading] = useState(true);
    const [winged, setWinged] = useState(false);
    const [snack, setSnack] = useState('');

    const [comments, setComments] = useState<Comment[]>([]);
    const [commentText, setCommentText] = useState('');
    const [commentAnon, setCommentAnon] = useState(true);
    const [submittingComment, setSubmittingComment] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const [storyRes, wingsRes, commentsRes] = await Promise.all([
                    storiesAPI.getOne(id),
                    wingsAPI.getMyWings(),
                    commentsAPI.getAll(id),
                ]);
                setStory(storyRes.data);
                const wingedIds = new Set(wingsRes.data.map((w: any) => w.story._id));
                setWinged(wingedIds.has(id));
                setComments(commentsRes.data ?? []);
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

    const handleReport = () => {
        if (!story) return;
        const reasons = ['Harmful content', 'Spam', 'Misinformation', 'Other'];
        Alert.alert(
            'Report Story',
            'Why are you reporting this story?',
            [
                ...reasons.map((reason) => ({
                    text: reason,
                    onPress: async () => {
                        try {
                            await reportsAPI.submit(story._id, reason);
                            setSnack('Story reported. Thank you.');
                        } catch {
                            setSnack('Could not submit report. Try again.');
                        }
                    },
                })),
                { text: 'Cancel', style: 'cancel' },
            ]
        );
    };

    const handleSubmitComment = async () => {
        if (!story || !commentText.trim()) return;
        setSubmittingComment(true);
        try {
            const { data } = await commentsAPI.create(story._id, {
                content: commentText.trim(),
                isAnonymous: commentAnon,
            });
            setComments((prev) => [...prev, data]);
            setCommentText('');
        } catch {
            setSnack('Could not post comment. Try again.');
        } finally {
            setSubmittingComment(false);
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

                <Divider style={styles.commentsDivider} />

                <Text variant="titleMedium" style={styles.commentsTitle}>
                    Comments ({comments.length})
                </Text>

                {comments.map((comment) => (
                    <View key={comment._id} style={styles.commentCard}>
                        <Text variant="bodySmall" style={styles.commentMeta}>
                            {comment.isAnonymous ? 'Anonymous' : comment.author?.username} ·{' '}
                            {new Date(comment.createdAt).toLocaleDateString()}
                        </Text>
                        <Text variant="bodyMedium">{comment.content}</Text>
                    </View>
                ))}

                {comments.length === 0 && (
                    <Text style={styles.noComments}>No comments yet. Be the first!</Text>
                )}

                {/* Comment input row */}
                <View style={styles.commentInputRow}>
                    <TextInput
                        style={styles.commentInput}
                        mode="outlined"
                        label="Add a comment…"
                        value={commentText}
                        onChangeText={setCommentText}
                        multiline
                        dense
                    />
                    <View style={styles.commentActions}>
                        <View style={styles.anonRow}>
                            <Text variant="bodySmall" style={styles.anonLabel}>Anon</Text>
                            <Switch
                                value={commentAnon}
                                onValueChange={setCommentAnon}
                                trackColor={{ true: '#6C63FF' }}
                            />
                        </View>
                        <IconButton
                            icon="send"
                            mode="contained"
                            containerColor="#6C63FF"
                            iconColor="#fff"
                            size={20}
                            onPress={handleSubmitComment}
                            disabled={submittingComment || !commentText.trim()}
                        />
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <WingButton count={story.wingCount} winged={winged} onPress={handleWing} disabled={isOwn} />
                {isOwn && <Text variant="bodySmall" style={styles.ownNote}>This is your story</Text>}
                <View style={styles.footerSpacer} />
                <IconButton
                    icon="flag-outline"
                    iconColor="#e11d48"
                    size={22}
                    onPress={handleReport}
                    style={styles.reportBtn}
                />
            </View>

            <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={2500}>
                {snack}
            </Snackbar>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    scroll: { padding: 20, paddingBottom: 100 },
    loader: { flex: 1, marginTop: 48 },
    notFound: { textAlign: 'center', marginTop: 48, color: '#888' },
    header: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 12 },
    chip: { backgroundColor: '#EDE9FE' },
    chipText: { fontSize: 12, color: '#5B21B6' },
    title: { fontWeight: '800', marginBottom: 4, lineHeight: 32 },
    author: { color: '#888', marginBottom: 12 },
    divider: { marginBottom: 16 },
    content: { lineHeight: 26, color: '#333' },
    commentsDivider: { marginTop: 24, marginBottom: 16 },
    commentsTitle: { fontWeight: '700', marginBottom: 12 },
    commentCard: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#EDE9FE',
    },
    commentMeta: { color: '#888', marginBottom: 4 },
    noComments: { color: '#aaa', textAlign: 'center', marginVertical: 12 },
    commentInputRow: { marginTop: 12, gap: 8 },
    commentInput: { backgroundColor: '#fff' },
    commentActions: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    anonRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    anonLabel: { color: '#555' },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    ownNote: { color: '#888' },
    footerSpacer: { flex: 1 },
    reportBtn: { margin: 0 },
});
