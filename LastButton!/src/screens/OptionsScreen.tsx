import React, { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    Linking,
    Modal,
    DeviceEventEmitter,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../utils/supabaseClient';
import { isOffensiveUsername } from '../utils/profanityFilter';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { LANGUAGE_NAMES, Language } from '../utils/i18n';

export default function OptionsScreen() {
    const { t, language, setLanguage } = useLanguage();
    const { isDark, toggleTheme, theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);

    const [username, setUsername] = useState('');
    const [totalCoins, setTotalCoins] = useState(0);
    const [personalBest, setPersonalBest] = useState(0);
    const [isEditingUsername, setIsEditingUsername] = useState(false);
    const [isTermsModalVisible, setIsTermsModalVisible] = useState(false);
    const [isPrivacyModalVisible, setIsPrivacyModalVisible] = useState(false);
    const [isAppsModalVisible, setIsAppsModalVisible] = useState(false);
    const [notifStatus, setNotifStatus] = useState<'granted' | 'denied' | 'undetermined'>('undetermined');

    useFocusEffect(
        useCallback(() => {
            const loadProfile = async () => {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;
                const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
                if (data) {
                    setUsername(data.username || '');
                    setTotalCoins(data.total_coins);
                    setPersonalBest(data.personal_best);
                }
            };
            const loadNotifStatus = async () => {
                const { status } = await Notifications.getPermissionsAsync();
                setNotifStatus(status as 'granted' | 'denied' | 'undetermined');
            };
            loadProfile();
            loadNotifStatus();
        }, [])
    );

    const saveUsername = async () => {
        if (isOffensiveUsername(username.trim())) {
            Alert.alert(t('alert_invalid_username_title'), t('alert_invalid_username_msg'));
            return;
        }
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { error } = await supabase.from('profiles').update({ username }).eq('id', user.id);
            if (error) {
                if (error.code === '23505') {
                    Alert.alert(t('alert_username_taken_title'), t('alert_username_taken_msg'));
                } else {
                    Alert.alert(t('alert_error'), t('alert_save_failed'));
                }
                return;
            }
            await AsyncStorage.setItem('username', username);
        }
        setIsEditingUsername(false);
    };

    const handleResetData = () => {
        Alert.alert(
            t('alert_reset_title'),
            t('alert_reset_msg'),
            [
                { text: t('alert_cancel'), style: 'cancel' },
                {
                    text: t('alert_reset_confirm'),
                    style: 'destructive',
                    onPress: async () => {
                        const { data: { user } } = await supabase.auth.getUser();
                        if (user) {
                            const { error } = await supabase.from('profiles').update({
                                total_coins: 0,
                                personal_best: 0,
                                current_presses: 0,
                                current_safety: 100,
                                is_exploded: false,
                                last_ad_watch_time: null,
                                item_lives: 2,
                                max_item_lives: 2,
                                item_shields: 0,
                                max_item_shields: 0,
                                item_freezes: 0,
                                max_item_freezes: 0,
                                upgrade_safety_retention: 0,
                                upgrade_double_press: 0,
                                upgrade_luck_start: 0,
                            }).eq('id', user.id);

                            if (error) {
                                Alert.alert(t('alert_error'), t('alert_reset_failed_msg'));
                                return;
                            }
                        }
                        await AsyncStorage.multiRemove(['totalCoins', 'personalBest', 'shopInventory']);
                        setTotalCoins(0);
                        setPersonalBest(0);
                        DeviceEventEmitter.emit('inventoryUpdated');
                        Alert.alert(t('alert_done'), t('alert_reset_done_msg'));
                    },
                },
            ]
        );
    };

    const LANGUAGES: Language[] = ['en', 'es', 'de', 'fr', 'zh'];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{t('settings_title')}</Text>
            </View>

            <ScrollView
                style={styles.scrollContent}
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Section */}
                <Text style={styles.sectionLabel}>{t('settings_profile')}</Text>
                <View style={styles.card}>
                    <View style={styles.fieldRow}>
                        <Text style={styles.fieldLabel}>{t('settings_username')}</Text>
                        {isEditingUsername ? (
                            <View style={styles.editRow}>
                                <TextInput
                                    style={styles.textInput}
                                    value={username}
                                    onChangeText={setUsername}
                                    placeholder={t('settings_username_placeholder')}
                                    placeholderTextColor={theme.placeholder}
                                    autoFocus
                                    maxLength={20}
                                />
                                <TouchableOpacity onPress={saveUsername} style={styles.saveButton}>
                                    <Feather name="check" size={16} color={theme.text} />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.valueRow} onPress={() => setIsEditingUsername(true)}>
                                <Text style={styles.fieldValue}>
                                    {username || t('settings_username_not_set')}
                                </Text>
                                <Feather name="edit-2" size={14} color={theme.iconMuted} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Stats Section */}
                <Text style={styles.sectionLabel}>{t('settings_statistics')}</Text>
                <View style={styles.card}>
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{totalCoins}</Text>
                            <Text style={styles.statLabel}>{t('settings_coins')}</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{personalBest}</Text>
                            <Text style={styles.statLabel}>{t('settings_best')}</Text>
                        </View>
                    </View>
                </View>

                {/* Appearance Section */}
                <Text style={styles.sectionLabel}>{t('settings_appearance')}</Text>
                <View style={styles.card}>
                    <TouchableOpacity style={styles.langRow} onPress={toggleTheme}>
                        <Text style={styles.fieldValue}>{t('settings_dark_mode')}</Text>
                        <Feather
                            name={isDark ? 'moon' : 'sun'}
                            size={16}
                            color={isDark ? '#D4AF37' : theme.textSecondary}
                        />
                    </TouchableOpacity>
                    <View style={styles.fieldDivider} />
                    <TouchableOpacity
                        style={styles.langRow}
                        onPress={() => {
                            if (notifStatus === 'granted') return;
                            Linking.openSettings();
                        }}
                    >
                        <Text style={styles.fieldValue}>{t('settings_notifications')}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={{ fontSize: 11, color: notifStatus === 'granted' ? '#4CAF50' : theme.textMuted }}>
                                {notifStatus === 'granted' ? t('settings_notif_on') : t('settings_notif_off')}
                            </Text>
                            {notifStatus !== 'granted' && (
                                <Feather name="external-link" size={13} color={theme.iconMuted} />
                            )}
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Language Section */}
                <Text style={styles.sectionLabel}>{t('settings_language')}</Text>
                <View style={styles.card}>
                    {LANGUAGES.map((lang, index) => (
                        <React.Fragment key={lang}>
                            {index > 0 && <View style={styles.fieldDivider} />}
                            <TouchableOpacity style={styles.langRow} onPress={() => setLanguage(lang)}>
                                <Text style={[styles.langText, language === lang && styles.langTextActive]}>
                                    {LANGUAGE_NAMES[lang]}
                                </Text>
                                {language === lang && (
                                    <Feather name="check" size={14} color={theme.text} />
                                )}
                            </TouchableOpacity>
                        </React.Fragment>
                    ))}
                </View>

                {/* About Section */}
                <Text style={styles.sectionLabel}>{t('settings_about')}</Text>
                <View style={styles.card}>
                    <View style={styles.fieldRow}>
                        <Text style={styles.fieldLabel}>{t('settings_version')}</Text>
                        <Text style={styles.fieldValueStatic}>3.0.0</Text>
                    </View>
                    <View style={styles.fieldDivider} />
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setIsAppsModalVisible(true)}>
                        <Text style={styles.fieldLabel}>{t('settings_developer')}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: theme.surfaceAlt, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
                            <Text style={[styles.fieldValueStatic, { color: theme.text }]}>Gleria Studio</Text>
                            <Feather name="arrow-right" size={12} color={theme.text} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Legal Section */}
                <Text style={styles.sectionLabel}>{t('settings_legal')}</Text>
                <View style={styles.card}>
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setIsTermsModalVisible(true)}>
                        <View style={styles.valueRow}>
                            <Text style={styles.fieldValue}>{t('settings_terms')}</Text>
                            <Feather name="chevron-right" size={14} color={theme.iconMuted} />
                        </View>
                    </TouchableOpacity>
                    <View style={styles.fieldDivider} />
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setIsPrivacyModalVisible(true)}>
                        <View style={styles.valueRow}>
                            <Text style={styles.fieldValue}>{t('settings_privacy')}</Text>
                            <Feather name="chevron-right" size={14} color={theme.iconMuted} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Support Section */}
                <Text style={styles.sectionLabel}>{t('settings_support')}</Text>
                <TouchableOpacity
                    style={styles.contactButton}
                    onPress={() => Linking.openURL('https://play.google.com/store/apps/details?id=com.manuglezg.lastbutton')}
                >
                    <Feather name="star" size={14} color={theme.text} />
                    <Text style={styles.contactText}>{t('settings_rate')}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.contactButton}
                    onPress={() => Linking.openURL('mailto:contactomglezg@gmail.com?subject=Last Button - Support Request')}
                >
                    <Feather name="mail" size={14} color={theme.text} />
                    <Text style={styles.contactText}>{t('settings_contact')}</Text>
                </TouchableOpacity>

                {/* Data */}
                <Text style={styles.sectionLabel}>{t('settings_data')}</Text>
                <TouchableOpacity style={styles.resetButton} onPress={handleResetData}>
                    <Feather name="trash-2" size={14} color="#CC0000" />
                    <Text style={styles.resetText}>{t('settings_reset')}</Text>
                </TouchableOpacity>

                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Terms Modal */}
            <Modal
                visible={isTermsModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setIsTermsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{t('terms_title')}</Text>
                            <TouchableOpacity onPress={() => setIsTermsModalVisible(false)} style={styles.modalCloseButton}>
                                <Feather name="x" size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false} style={{ marginBottom: 20 }}>
                            <Text style={styles.modalSectionTitle}>{t('terms_s1_title')}</Text>
                            <Text style={styles.modalText}>{t('terms_s1_text')}</Text>
                            <Text style={styles.modalSectionTitle}>{t('terms_s2_title')}</Text>
                            <Text style={styles.modalText}>{t('terms_s2_text')}</Text>
                            <Text style={styles.modalSectionTitle}>{t('terms_s3_title')}</Text>
                            <Text style={styles.modalText}>{t('terms_s3_text')}</Text>
                            <Text style={styles.modalSectionTitle}>{t('terms_s4_title')}</Text>
                            <Text style={styles.modalText}>{t('terms_s4_text')}</Text>
                            <Text style={styles.modalSectionTitle}>{t('terms_s5_title')}</Text>
                            <Text style={styles.modalText}>{t('terms_s5_text')}</Text>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Privacy Modal */}
            <Modal
                visible={isPrivacyModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setIsPrivacyModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{t('privacy_title')}</Text>
                            <TouchableOpacity onPress={() => setIsPrivacyModalVisible(false)} style={styles.modalCloseButton}>
                                <Feather name="x" size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView showsVerticalScrollIndicator={false} style={{ marginBottom: 20 }}>
                            <Text style={styles.modalSectionTitle}>{t('privacy_s1_title')}</Text>
                            <Text style={styles.modalText}>{t('privacy_s1_text')}</Text>
                            <Text style={styles.modalSectionTitle}>{t('privacy_s2_title')}</Text>
                            <Text style={styles.modalText}>{t('privacy_s2_text')}</Text>
                            <Text style={styles.modalSectionTitle}>{t('privacy_s3_title')}</Text>
                            <Text style={styles.modalText}>{t('privacy_s3_text')}</Text>
                            <Text style={styles.modalSectionTitle}>{t('privacy_s4_title')}</Text>
                            <Text style={styles.modalText}>{t('privacy_s4_text')}</Text>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* Gleria Studio Apps Modal */}
            <Modal
                visible={isAppsModalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setIsAppsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { paddingBottom: 24 }]}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{t('settings_discover_apps')}</Text>
                            <TouchableOpacity onPress={() => setIsAppsModalVisible(false)} style={styles.modalCloseButton}>
                                <Feather name="x" size={24} color={theme.text} />
                            </TouchableOpacity>
                        </View>
                        <Text style={[styles.modalText, { marginBottom: 20 }]}>{t('settings_discover_apps_desc')}</Text>
                        <TouchableOpacity
                            style={[styles.langRow, { backgroundColor: theme.surfaceAlt, borderRadius: 10, paddingHorizontal: 16, marginBottom: 10 }]}
                            onPress={() => { Linking.openURL('https://manuelgonzga.github.io/'); setIsAppsModalVisible(false); }}
                        >
                            <Feather name="globe" size={16} color={theme.iconMuted} />
                            <Text style={[styles.fieldValue, { flex: 1, marginLeft: 10 }]}>Web</Text>
                            <Feather name="external-link" size={13} color={theme.iconMuted} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.langRow, { backgroundColor: theme.surfaceAlt, borderRadius: 10, paddingHorizontal: 16 }]}
                            onPress={() => { Linking.openURL('https://play.google.com/store/apps/developer?id=Gleria+Studio&hl=es_419'); setIsAppsModalVisible(false); }}
                        >
                            <Feather name="smartphone" size={16} color={theme.iconMuted} />
                            <Text style={[styles.fieldValue, { flex: 1, marginLeft: 10 }]}>Google Play</Text>
                            <Feather name="external-link" size={13} color={theme.iconMuted} />
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const createStyles = (theme: ReturnType<typeof import('../contexts/ThemeContext').useTheme>['theme']) =>
    StyleSheet.create({
        container: { flex: 1, backgroundColor: theme.bg },
        header: {
            paddingHorizontal: 16,
            paddingTop: 60,
            paddingBottom: 20,
            backgroundColor: theme.bg,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
        },
        title: { fontSize: 24, fontWeight: '800', letterSpacing: 3, color: theme.text },
        scrollContent: { flex: 1 },
        scrollContainer: { paddingHorizontal: 16, paddingTop: 24 },
        sectionLabel: {
            fontSize: 10, fontWeight: '700', color: theme.textSecondary,
            letterSpacing: 2, marginBottom: 10, marginTop: 8,
        },
        card: {
            backgroundColor: theme.surface,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 4,
            paddingHorizontal: 16,
            paddingVertical: 4,
            marginBottom: 24,
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 2,
        },
        fieldRow: { paddingVertical: 14 },
        fieldLabel: { fontSize: 9, fontWeight: '700', color: theme.textSecondary, letterSpacing: 2, marginBottom: 6 },
        fieldValue: { fontSize: 14, fontWeight: '500', color: theme.text },
        fieldValueStatic: { fontSize: 14, fontWeight: '500', color: theme.text },
        valueRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
        editRow: { flexDirection: 'row', alignItems: 'center' },
        textInput: {
            flex: 1, fontSize: 14, fontWeight: '500', color: theme.text,
            borderBottomWidth: 1, borderBottomColor: theme.inputBorder, paddingVertical: 4,
        },
        saveButton: { marginLeft: 12, padding: 6 },
        fieldDivider: { height: 1, backgroundColor: theme.border },
        statsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
        statItem: { flex: 1, alignItems: 'center' },
        statValue: { fontSize: 28, fontWeight: '300', color: theme.text, letterSpacing: -1 },
        statLabel: { fontSize: 9, fontWeight: '700', color: theme.textSecondary, letterSpacing: 2, marginTop: 4 },
        statDivider: { width: 1, height: 40, backgroundColor: theme.border },
        langRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
        langText: { fontSize: 14, fontWeight: '500', color: theme.textSecondary },
        langTextActive: { color: theme.text, fontWeight: '700' },
        resetButton: {
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            paddingVertical: 14, borderWidth: 1, borderColor: theme.border,
            borderRadius: 4, marginBottom: 24,
        },
        resetText: { fontSize: 11, fontWeight: '700', color: '#CC0000', letterSpacing: 2, marginLeft: 8 },
        bottomSpacer: { height: 40 },
        contactButton: {
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            paddingVertical: 14, borderWidth: 1, borderColor: theme.border,
            borderRadius: 4, marginBottom: 24, backgroundColor: theme.surfaceAlt,
        },
        contactText: { fontSize: 11, fontWeight: '700', color: theme.text, letterSpacing: 2, marginLeft: 8 },
        modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
        modalContent: {
            backgroundColor: theme.surface,
            borderTopLeftRadius: 16, borderTopRightRadius: 16,
            padding: 24, paddingBottom: 40, maxHeight: '85%',
            shadowColor: '#000', shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.1, shadowRadius: 12, elevation: 10,
        },
        modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
        modalTitle: { fontSize: 16, fontWeight: '800', color: theme.text, letterSpacing: 1.5 },
        modalCloseButton: { padding: 4 },
        modalSectionTitle: { fontSize: 14, fontWeight: '800', color: theme.text, marginTop: 16, marginBottom: 8 },
        modalText: { fontSize: 13, fontWeight: '500', color: theme.textSubtle, lineHeight: 22 },
    });
