import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';

interface AuthUser {
    username: string;
    wingsEarned: number;
    storiesShared: number;
}

interface AuthContextType {
    user: AuthUser | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: (updates: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const restore = async () => {
            const stored = await AsyncStorage.getItem('authUser');
            if (stored) setUser(JSON.parse(stored));
            setLoading(false);
        };
        restore();
    }, []);

    const login = async (username: string, password: string) => {
        const { data } = await authAPI.login(username, password);
        await AsyncStorage.setItem('accessToken', data.accessToken);
        const authUser: AuthUser = {
            username: data.username,
            wingsEarned: data.wingsEarned,
            storiesShared: data.storiesShared,
        };
        await AsyncStorage.setItem('authUser', JSON.stringify(authUser));
        setUser(authUser);
    };

    const register = async (username: string, password: string) => {
        await authAPI.register(username, password);
        await login(username, password);
    };

    const logout = async () => {
        try { await authAPI.logout(); } catch { /* ignore */ }
        await AsyncStorage.multiRemove(['accessToken', 'authUser']);
        setUser(null);
    };

    const refreshUser = (updates: Partial<AuthUser>) => {
        setUser((prev) => {
            if (!prev) return prev;
            const updated = { ...prev, ...updates };
            AsyncStorage.setItem('authUser', JSON.stringify(updated));
            return updated;
        });
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};
