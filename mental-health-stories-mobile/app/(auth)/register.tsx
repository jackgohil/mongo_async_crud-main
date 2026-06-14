import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput, HelperText } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen() {
    const { register } = useAuth();
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async () => {
        if (!username || !password || !confirm) { setError('Please fill in all fields.'); return; }
        if (password !== confirm) { setError('Passwords do not match.'); return; }
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        setLoading(true);
        setError('');
        try {
            await register(username, password);
        } catch (e: any) {
            const msg = e?.response?.status === 409 ? 'Username already taken.' : 'Registration failed.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
            <View style={styles.inner}>
                <Text style={styles.logo}>🪽</Text>
                <Text variant="headlineMedium" style={styles.heading}>Join Wings</Text>
                <Text variant="bodyMedium" style={styles.sub}>Your story can give someone else wings.</Text>

                <TextInput label="Username" value={username} onChangeText={setUsername}
                    autoCapitalize="none" style={styles.input} mode="outlined" />
                <TextInput label="Password" value={password} onChangeText={setPassword}
                    secureTextEntry style={styles.input} mode="outlined" />
                <TextInput label="Confirm Password" value={confirm} onChangeText={setConfirm}
                    secureTextEntry style={styles.input} mode="outlined" />
                <HelperText type="error" visible={!!error}>{error}</HelperText>

                <Button mode="contained" onPress={handleRegister} loading={loading} style={styles.btn}>
                    Create Account
                </Button>
                <Button onPress={() => router.back()} style={styles.link}>
                    Already have an account? Log In
                </Button>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    inner: { flex: 1, justifyContent: 'center', padding: 24 },
    logo: { fontSize: 52, textAlign: 'center', marginBottom: 4 },
    heading: { textAlign: 'center', fontWeight: '700', color: '#333', marginBottom: 4 },
    sub: { textAlign: 'center', color: '#888', marginBottom: 28 },
    input: { marginBottom: 12 },
    btn: { marginTop: 8, borderRadius: 8 },
    link: { marginTop: 8 },
});
