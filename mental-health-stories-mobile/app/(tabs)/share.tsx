import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, HelperText, Switch, Text, TextInput } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { storiesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['anxiety', 'depression', 'trauma', 'grief', 'relationships', 'addiction', 'other'];

export default function ShareScreen() {
    const router = useRouter();
    const { refreshUser } = useAuth();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('');
    const [isAnonymous, setIsAnonymous] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async () => {
        if (!title || !content || !category) {
            setError('Please fill in all fields and pick a category.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            await storiesAPI.create({ title, content, category, isAnonymous });
            refreshUser({ storiesShared: undefined }); // trigger re-fetch on profile
            setSuccess(true);
            setTitle('');
            setContent('');
            setCategory('');
            setIsAnonymous(true);
            setTimeout(() => {
                setSuccess(false);
                router.push('/(tabs)/feed');
            }, 1500);
        } catch {
            setError('Failed to share your story. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                <Text variant="headlineSmall" style={styles.heading}>Share Your Story</Text>
                <Text variant="bodySmall" style={styles.sub}>
                    Your courage to share earns you a wing 🪽 and may give others strength.
                </Text>

                <TextInput
                    label="Title"
                    value={title}
                    onChangeText={setTitle}
                    mode="outlined"
                    style={styles.input}
                    maxLength={200}
                />

                <Text variant="labelMedium" style={styles.label}>Category</Text>
                <View style={styles.chips}>
                    {CATEGORIES.map((cat) => (
                        <Chip
                            key={cat}
                            selected={category === cat}
                            onPress={() => setCategory(cat)}
                            style={[styles.chip, category === cat && styles.chipActive]}
                            textStyle={category === cat ? styles.chipTextActive : undefined}
                        >
                            {cat}
                        </Chip>
                    ))}
                </View>

                <TextInput
                    label="Your story..."
                    value={content}
                    onChangeText={setContent}
                    mode="outlined"
                    multiline
                    numberOfLines={8}
                    style={styles.textarea}
                />

                <View style={styles.toggle}>
                    <View>
                        <Text variant="bodyMedium">Share anonymously</Text>
                        <Text variant="bodySmall" style={styles.toggleSub}>Your name won't be shown</Text>
                    </View>
                    <Switch value={isAnonymous} onValueChange={setIsAnonymous} color="#6C63FF" />
                </View>

                {success && <Text style={styles.success}>🪽 Story shared! You earned a wing.</Text>}
                <HelperText type="error" visible={!!error}>{error}</HelperText>

                <Button mode="contained" onPress={handleSubmit} loading={loading} style={styles.btn}>
                    Share Story
                </Button>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    scroll: { padding: 20, paddingBottom: 48 },
    heading: { fontWeight: '700', marginBottom: 4 },
    sub: { color: '#888', marginBottom: 20, lineHeight: 18 },
    label: { marginBottom: 8, color: '#555' },
    input: { marginBottom: 16 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    chip: { backgroundColor: '#EDE9FE' },
    chipActive: { backgroundColor: '#6C63FF' },
    chipTextActive: { color: '#fff' },
    textarea: { marginBottom: 16, minHeight: 160 },
    toggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, backgroundColor: '#fff', padding: 12, borderRadius: 8 },
    toggleSub: { color: '#888' },
    success: { color: '#22c55e', textAlign: 'center', marginBottom: 8, fontWeight: '700' },
    btn: { borderRadius: 8 },
});
