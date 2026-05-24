import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, Text, Chip } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { WingButton } from './WingButton';
import { FeaturedBadge } from './FeaturedBadge';
import { wingsAPI } from '../services/api';

export interface Story {
    _id: string;
    title: string;
    content: string;
    category: string;
    isAnonymous: boolean;
    author?: { username: string };
    wingCount: number;
    isFeatured: boolean;
    createdAt: string;
}

interface StoryCardProps {
    story: Story;
    myWingedIds: Set<string>;
    ownerId?: string;
    currentUsername?: string;
    onWingChange?: (storyId: string, delta: number) => void;
}

export const StoryCard = ({ story, myWingedIds, currentUsername, onWingChange }: StoryCardProps) => {
    const router = useRouter();
    const winged = myWingedIds.has(story._id);
    const isOwn = !story.isAnonymous && story.author?.username === currentUsername;

    const handleWing = async () => {
        try {
            if (winged) {
                await wingsAPI.remove(story._id);
                onWingChange?.(story._id, -1);
            } else {
                await wingsAPI.give(story._id);
                onWingChange?.(story._id, 1);
            }
        } catch { /* silently ignore — errors shown on detail screen */ }
    };

    const authorLabel = story.isAnonymous ? 'Anonymous' : (story.author?.username ?? 'Unknown');

    return (
        <Card style={styles.card} onPress={() => router.push(`/story/${story._id}`)}>
            <Card.Content>
                <View style={styles.header}>
                    <View style={styles.badges}>
                        {story.isFeatured && <FeaturedBadge />}
                        <Chip style={styles.chip} textStyle={styles.chipText}>{story.category}</Chip>
                    </View>
                </View>
                <Text variant="titleMedium" style={styles.title}>{story.title}</Text>
                <Text variant="bodySmall" style={styles.author}>by {authorLabel}</Text>
                <Text variant="bodyMedium" numberOfLines={3} style={styles.excerpt}>
                    {story.content}
                </Text>
            </Card.Content>
            <Card.Actions style={styles.actions}>
                <WingButton
                    count={story.wingCount}
                    winged={winged}
                    onPress={handleWing}
                    disabled={isOwn}
                />
            </Card.Actions>
        </Card>
    );
};

const styles = StyleSheet.create({
    card: { marginHorizontal: 16, marginVertical: 8, borderRadius: 12 },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    badges: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
    chip: { height: 24, backgroundColor: '#EDE9FE' },
    chipText: { fontSize: 11, color: '#5B21B6' },
    title: { fontWeight: '700', marginBottom: 2 },
    author: { color: '#888', marginBottom: 6 },
    excerpt: { color: '#444', lineHeight: 20 },
    actions: { paddingHorizontal: 12 },
});
