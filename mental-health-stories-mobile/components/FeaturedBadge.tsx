import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

export const FeaturedBadge = () => (
    <View style={styles.badge}>
        <Text style={styles.text}>Featured</Text>
    </View>
);

const styles = StyleSheet.create({
    badge: {
        backgroundColor: '#FFD700',
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 2,
        alignSelf: 'flex-start',
    },
    text: {
        fontSize: 11,
        fontWeight: '700',
        color: '#333',
    },
});
