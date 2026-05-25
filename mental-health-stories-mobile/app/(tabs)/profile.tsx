import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
    ActivityIndicator,
    Button,
    Card,
    Modal,
    Portal,
    Snackbar,
    Text,
    TextInput,
} from 'react-native-paper';
import { useRouter } from 'expo-router';
import { profileAPI, storiesAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Story } from '../../components/StoryCard';

export default function ProfileScreen() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [myStories, setMyStories] = useState<Story[]>([]);
    const [loading, setLoading] = useState(true);

    // Change password modal state
    const [pwdModalVisible, setPwdModalVisible] = useState(false);
    const [currentPwd, setCurrentPwd] = useState('');
    const [newPwd, setNewPwd] = useState('');
    const [confirmPwd, setConfirmPwd] = useState('');
    const [pwdLoading, setPwdLoading] = useState(false);
    const [snack, setSnack] = useState('');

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

    const openPwdModal = () => {
        setCurrentPwd('');
        setNewPwd('');
        setConfirmPwd('');
        setPwdModalVisible(true);
    };

    const closePwdModal = () => {
        setPwdModalVisible(false);
    };

    const handleChangePassword = async () => {
        if (!currentPwd.trim() || !newPwd.trim() || !confirmPwd.trim()) {
            setSnack('Please fill in all fields.');
            return;
        }
        if (newPwd !== confirmPwd) {
            setSnack('New passwords do not match.');
            return;
        }
        if (newPwd.length < 6) {
            setSnack('New password must be at least 6 characters.');
            return;
        }
        setPwdLoading(true);
        try {
            await profileAPI.changePassword(currentPwd, newPwd);
            setSnack('Password changed successfully.');
            closePwdModal();
        } catch (e: any) {
            const msg = e?.response?.data?.message ?? 'Could not change password. Try again.';
            setSnack(msg);
        } finally {
            setPwdLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Portal>
                <Modal
                    visible={pwdModalVisible}
                    onDismiss={closePwdModal}
                    contentContainerStyle={styles.modal}
                >
                    <Text variant="titleLarge" style={styles.modalTitle}>Change Password</Text>

                    <TextInput
                        mode="outlined"
                        label="Current Password"
                        value={currentPwd}
                        onChangeText={setCurrentPwd}
                        secureTextEntry
                        style={styles.modalInput}
                    />
                    <TextInput
                        mode="outlined"
                        label="New Password"
                        value={newPwd}
                        onChangeText={setNewPwd}
                        secureTextEntry
                        style={styles.modalInput}
                    />
                    <TextInput
                        mode="outlined"
                        label="Confirm New Password"
                        value={confirmPwd}
                        onChangeText={setConfirmPwd}
                        secureTextEntry
                        style={styles.modalInput}
                    />

                    <View style={styles.modalButtons}>
                        <Button
                            mode="outlined"
                            onPress={closePwdModal}
                            style={styles.modalCancelBtn}
                            disabled={pwdLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            mode="contained"
                            onPress={handleChangePassword}
                            loading={pwdLoading}
                            disabled={pwdLoading}
                            style={styles.modalSaveBtn}
                        >
                            Save
                        </Button>
                    </View>
                </Modal>
            </Portal>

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
                        <View>
                            <Button
                                mode="outlined"
                                onPress={openPwdModal}
                                style={styles.changePwdBtn}
                                icon="lock-reset"
                            >
                                Change Password
                            </Button>
                            <Button
                                mode="outlined"
                                onPress={handleLogout}
                                style={styles.logoutBtn}
                                textColor="#e11d48"
                            >
                                Log Out
                            </Button>
                        </View>
                    )
                }
                contentContainerStyle={styles.list}
            />

            <Snackbar visible={!!snack} onDismiss={() => setSnack('')} duration={3000}>
                {snack}
            </Snackbar>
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
    changePwdBtn: { margin: 24, marginBottom: 8, borderColor: '#6C63FF' },
    logoutBtn: { marginHorizontal: 24, marginBottom: 24, borderColor: '#e11d48' },
    // Modal styles
    modal: {
        backgroundColor: '#fff',
        borderRadius: 16,
        margin: 24,
        padding: 24,
    },
    modalTitle: { fontWeight: '700', marginBottom: 20, textAlign: 'center' },
    modalInput: { marginBottom: 12, backgroundColor: '#fff' },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
    modalCancelBtn: { borderColor: '#888' },
    modalSaveBtn: { backgroundColor: '#6C63FF' },
});
