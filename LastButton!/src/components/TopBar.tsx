import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';

interface TopBarProps {
    pressCount: number;
    rank: string;
    coins: number;
}

export default function TopBar({ pressCount, rank, coins }: TopBarProps) {
    const { t } = useLanguage();
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);

    return (
        <View style={styles.container}>
            <View style={styles.item}>
                <Text style={styles.label}>{t('topbar_presses')}</Text>
                <Text style={styles.value}>{pressCount}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.item}>
                <Text style={styles.label}>{t('topbar_rank')}</Text>
                <Text style={styles.value}>{rank}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.item}>
                <Text style={styles.label}>{t('topbar_coins')}</Text>
                <Text style={styles.value}>🪙 {coins}</Text>
            </View>
        </View>
    );
}

const createStyles = (theme: ReturnType<typeof import('../contexts/ThemeContext').useTheme>['theme']) =>
    StyleSheet.create({
        container: {
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'center',
            paddingVertical: 16,
            paddingHorizontal: 16,
            backgroundColor: theme.bg,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
        },
        item: { alignItems: 'center', flex: 1 },
        label: { color: theme.textMuted, fontSize: 10, fontWeight: '500', letterSpacing: 2, marginBottom: 6 },
        value: { color: theme.text, fontSize: 16, fontWeight: '700', letterSpacing: 1 },
        divider: { width: 1, height: 24, backgroundColor: theme.border },
    });
