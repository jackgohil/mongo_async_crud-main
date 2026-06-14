import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput, HelperText } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
    const { login } = useAuth();
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        if (!username || !password) { setError('Please fill in all fields.'); return; }
        setLoading(true);
        setError('');
        try {
            await login(username, password);
        } catch {
            setError('Invalid username or password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
            <View style={styles.inner}>
                <Text style={styles.logo}>🪽 Wings</Text>
                <Text variant="headlineSmall" style={styles.tagline}>Share. Heal. Inspire.</Text>

                <TextInput label="Username" value={username} onChangeText={setUsername}
                    autoCapitalize="none" style={styles.input} mode="outlined" />
                <TextInput label="Password" value={password} onChangeText={setPassword}
                    secureTextEntry style={styles.input} mode="outlined" />
                <HelperText type="error" visible={!!error}>{error}</HelperText>

                <Button mode="contained" onPress={handleLogin} loading={loading} style={styles.btn}>
                    Log In
                </Button>
                <Button onPress={() => router.push('/(auth)/register')} style={styles.link}>
                    Don't have an account? Register
                </Button>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F3FF' },
    inner: { flex: 1, justifyContent: 'center', padding: 24 },
    logo: { fontSize: 52, textAlign: 'center', marginBottom: 4 },
    tagline: { textAlign: 'center', color: '#6C63FF', marginBottom: 32 },
    input: { marginBottom: 12 },
    btn: { marginTop: 8, borderRadius: 8 },
    link: { marginTop: 8 },
});
