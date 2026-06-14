import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface WingButtonProps {
    count: number;
    winged: boolean;
    onPress: () => void;
    disabled?: boolean;
}

export const WingButton = ({ count, winged, onPress, disabled }: WingButtonProps) => {
    const scale = useRef(new Animated.Value(1)).current;

    const handlePress = () => {
        Animated.sequence([
            Animated.spring(scale, { toValue: 1.4, useNativeDriver: true }),
            Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
        ]).start();
        onPress();
    };

    return (
        <Pressable onPress={handlePress} disabled={disabled} style={styles.container}>
            <View style={styles.row}>
                <Animated.Text style={[styles.wing, { transform: [{ scale }] }]}>
                    {winged ? '🪽' : '🪶'}
                </Animated.Text>
                <Text style={[styles.count, winged && styles.winged]}>{count}</Text>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: { padding: 4 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    wing: { fontSize: 22 },
    count: { fontSize: 14, color: '#888' },
    winged: { color: '#6C63FF', fontWeight: '700' },
});
