import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    Image,
    Dimensions,
    Modal,
    ScrollView,
    Linking,
    DeviceEventEmitter,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { supabase } from '../utils/supabaseClient';
import { SHOP_ITEMS, ShopItem } from '../utils/mockData';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { trackShopPurchase } from '../utils/telemetry';

// AdMob Interstitial — only available in development builds, not in Expo Go
let InterstitialAd: any = null;
let AdEventType: any = null;
let ADS_AVAILABLE = false;
try {
    const ads = require('react-native-google-mobile-ads');
    InterstitialAd = ads.InterstitialAd;
    AdEventType = ads.AdEventType;
    ADS_AVAILABLE = true;
} catch (e) {
    // Native module not available (Expo Go) — will fallback to alert
}

const INTERSTITIAL_AD_UNIT_ID = 'ca-app-pub-2998281942732349/9718049519';

const { width, height } = Dimensions.get('window');
const COLUMN_WIDTH = width / 2;

export default function ShopScreen() {
    const { t, tf } = useLanguage();
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const [balance, setBalance] = useState(0);
    const [inventory, setInventory] = useState<Record<string, number>>({});
    const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);

    // Interstitial Ad state
    const interstitialRef = useRef<any>(null);
    const adLoadedRef = useRef(false);

    useEffect(() => {
        if (!ADS_AVAILABLE || !InterstitialAd) return;

        const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT_ID);
        interstitialRef.current = interstitial;

        const loadedUnsub = interstitial.addAdEventListener(AdEventType.LOADED, () => {
            adLoadedRef.current = true;
        });
        const closedUnsub = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
            // Reload a new ad for next time
            adLoadedRef.current = false;
            interstitial.load();
        });
        const errorUnsub = interstitial.addAdEventListener(AdEventType.ERROR, (error: any) => {
            console.warn('Interstitial ad error:', error);
            adLoadedRef.current = false;
        });

        interstitial.load();

        return () => {
            loadedUnsub();
            closedUnsub();
            errorUnsub();
        };
    }, []);

    // Map mock data IDs to DB columns
    const dbColumnMap: Record<string, string> = {
        'extra_life': 'max_item_lives',
        'shield': 'upgrade_shield',
        'gamble': 'max_item_gamble',
        'freeze_percentage': 'max_item_freezes',
        'safety_retention': 'upgrade_safety_retention',
        'double_press': 'upgrade_double_press',
        'luck_start': 'upgrade_luck_start',
        'dare': 'max_item_dare',
    };

    // Refresh balance and inventory every time the screen is focused
    useFocusEffect(
        useCallback(() => {
            const loadData = async () => {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const { data } = await supabase
                        .from('profiles')
                        .select('total_coins, max_item_lives, upgrade_shield, max_item_freezes, max_item_gamble, upgrade_safety_retention, upgrade_double_press, upgrade_luck_start, max_item_dare')
                        .eq('id', user.id)
                        .single();

                    if (data) {
                        setBalance(data.total_coins);
                        AsyncStorage.setItem('totalCoins', String(data.total_coins));

                        setInventory({
                            'extra_life': data.max_item_lives || 0,
                            'shield': data.upgrade_shield || 0,
                            'gamble': data.max_item_gamble || 0,
                            'freeze_percentage': data.max_item_freezes || 0,
                            'safety_retention': data.upgrade_safety_retention || 0,
                            'double_press': data.upgrade_double_press || 0,
                            'luck_start': data.upgrade_luck_start || 0,
                            'dare': data.max_item_dare || 0,
                        });
                    }
                }
            };
            loadData();
        }, [])
    );

    const getPrice = (item: ShopItem) => {
        // We offset EXTRA_LIFE by 2 because players start with 2 lives,
        // so buying the "3rd" life should cost the level 0 price, not level 2 price.
        // Or we just treat their max_item_lives - 2 as their purchase level.
        let purchaseLevel = inventory[item.id] || 0;
        if (item.id === 'extra_life') {
            purchaseLevel = Math.max(0, purchaseLevel - 2);
        }

        return Math.floor(item.basePrice * Math.pow(item.priceMultiplier, purchaseLevel));
    };

    const handlePurchase = async (item: ShopItem) => {
        let purchaseLevel = inventory[item.id] || 0;
        if (item.id === 'extra_life') {
            purchaseLevel = Math.max(0, purchaseLevel - 2);
        }
        if (purchaseLevel >= 3) {
            Alert.alert(t('alert_max_level_title'), tf('alert_max_level_msg', { name: getItemName(item) }));
            return;
        }

        const price = getPrice(item);
        if (balance >= price) {
            const newBalance = balance - price;
            setBalance(newBalance);
            AsyncStorage.setItem('totalCoins', String(newBalance));

            const currentLevel = inventory[item.id] || 0;
            const newLevel = currentLevel + 1;
            const newInventory = { ...inventory, [item.id]: newLevel };
            setInventory(newInventory);

            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const dbColumn = dbColumnMap[item.id];

                const updatePayload: any = {
                    total_coins: newBalance,
                    [dbColumn]: newLevel
                };

                if (item.id === 'extra_life') {
                    updatePayload.item_lives = newLevel;
                    updatePayload.is_exploded = false;
                }
                if (item.id === 'freeze_percentage') updatePayload.item_freezes = newLevel;
                if (item.id === 'gamble') updatePayload.item_gamble = newLevel;
                if (item.id === 'dare') updatePayload.item_dare = newLevel;

                await supabase.from('profiles').update(updatePayload).eq('id', user.id);

                DeviceEventEmitter.emit('inventoryUpdated');
            }
            trackShopPurchase(item.id, price);
            setSelectedItem(null);

            // Show interstitial ad after purchase
            if (ADS_AVAILABLE && interstitialRef.current && adLoadedRef.current) {
                interstitialRef.current.show();
            }
        } else {
            Alert.alert(
                t('alert_insufficient_funds_title'),
                tf('alert_insufficient_funds_msg', { amount: price - balance })
            );
        }
    };

    const getItemName = (item: ShopItem): string =>
        t(`item_${item.id}_name` as any) || item.name;

    const getItemDesc = (item: ShopItem): string =>
        t(`item_${item.id}_desc` as any) || item.description;

    const getItemCategory = (item: ShopItem): string =>
        item.category === 'PER GAME' ? t('item_category_per_game') : t('item_category_upgrade');

    const renderItem = ({ item }: { item: ShopItem }) => {
        let purchaseLevel = inventory[item.id] || 0;
        if (item.id === 'extra_life') {
            purchaseLevel = Math.max(0, purchaseLevel - 2);
        }
        const isMaxLevel = purchaseLevel >= 3;

        const price = getPrice(item);
        const canAfford = balance >= price;
        const currentLevel = inventory[item.id] || 0;

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => setSelectedItem(item)}
            >
                <View style={[styles.iconBox, { backgroundColor: item.iconColor + '1A' }]}>
                    <Feather name={item.iconName} size={28} color={item.iconColor} />
                </View>

                <View style={styles.cardContent}>
                    <Text style={styles.name} numberOfLines={1}>
                        {getItemName(item)}
                    </Text>
                    <Text style={styles.itemCategory} numberOfLines={1}>
                        {getItemCategory(item)}
                    </Text>
                    <View style={styles.priceRow}>
                        <Text style={[styles.price, (!canAfford || isMaxLevel) && styles.priceDisabled]}>
                            {isMaxLevel ? t('shop_max') : `${price} C`}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardRight}>
                    {currentLevel > 0 && (
                        <View style={[styles.levelBadge, { borderColor: item.iconColor }]}>
                            <Text style={[styles.levelText, { color: item.iconColor }]}>{t('shop_lvl')} {currentLevel}</Text>
                        </View>
                    )}
                    <Feather name="chevron-right" size={20} color="#CCCCCC" />
                </View>
            </TouchableOpacity>
        );
    };

    let modalPurchaseLevel = 0;
    if (selectedItem) {
        modalPurchaseLevel = inventory[selectedItem.id] || 0;
        if (selectedItem.id === 'extra_life') {
            modalPurchaseLevel = Math.max(0, modalPurchaseLevel - 2);
        }
    }
    const isModalMaxLevel = modalPurchaseLevel >= 3;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{t('shop_title')}</Text>
                <Text style={styles.balanceText}>{balance} C</Text>
            </View>

            <FlatList
                data={SHOP_ITEMS}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
            />

            {/* Product Detail Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={selectedItem !== null}
                onRequestClose={() => setSelectedItem(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {selectedItem && (
                            <ScrollView
                                showsVerticalScrollIndicator={false}
                                bounces={false}
                            >
                                {/* Close button */}
                                <TouchableOpacity
                                    style={styles.modalCloseIcon}
                                    onPress={() => setSelectedItem(null)}
                                >
                                    <Feather name="x" size={24} color="#000000" />
                                </TouchableOpacity>

                                {/* Product Icon Container */}
                                <View style={[styles.modalImageContainer, { backgroundColor: selectedItem.iconColor + '1A' }]}>
                                    <Feather name={selectedItem.iconName} size={80} color={selectedItem.iconColor} />
                                </View>

                                {/* Details */}
                                <View style={styles.modalDetails}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <View>
                                            <Text style={styles.modalCategory}>
                                                {getItemCategory(selectedItem)}
                                            </Text>
                                            <Text style={styles.modalName}>
                                                {getItemName(selectedItem)}
                                            </Text>
                                        </View>
                                        <View style={[styles.modalLevelBadge, { borderColor: selectedItem.iconColor }]}>
                                            <Text style={[styles.modalLevelText, { color: selectedItem.iconColor }]}>
                                                {t('shop_lvl').toUpperCase()} {inventory[selectedItem.id] || 0}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text style={styles.modalDescription}>
                                        {getItemDesc(selectedItem)}
                                    </Text>

                                    <View style={styles.modalPriceRow}>
                                        <Text style={styles.modalPrice}>
                                            {isModalMaxLevel ? t('shop_max_level') : `${getPrice(selectedItem)} C`}
                                        </Text>
                                        {!isModalMaxLevel && balance < getPrice(selectedItem) && (
                                            <Text style={styles.modalPriceNote}>
                                                {getPrice(selectedItem) - balance} {t('shop_more_needed')}
                                            </Text>
                                        )}
                                    </View>

                                    {/* Buy Button */}
                                    <TouchableOpacity
                                        style={[
                                            styles.buyButton,
                                            (balance < getPrice(selectedItem) || isModalMaxLevel) && styles.buyButtonDisabled,
                                        ]}
                                        onPress={() => handlePurchase(selectedItem)}
                                        disabled={isModalMaxLevel}
                                    >
                                        <Text style={[
                                            styles.buyButtonText,
                                            (balance < getPrice(selectedItem) || isModalMaxLevel) && styles.buyButtonTextDisabled,
                                        ]}>
                                            {isModalMaxLevel ? t('shop_max_level_reached') : (balance >= getPrice(selectedItem) ? t('shop_purchase') : t('shop_insufficient_coins'))}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        )}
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
            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
            paddingHorizontal: 16, paddingTop: 60, paddingBottom: 20,
            backgroundColor: theme.bg, borderBottomWidth: 1, borderBottomColor: theme.border,
        },
        title: { fontSize: 24, fontWeight: '800', letterSpacing: 3, color: theme.text },
        balanceText: { color: theme.text, fontSize: 12, fontWeight: '600', letterSpacing: 1, marginBottom: 4 },
        listContainer: { paddingTop: 16, paddingBottom: 40, paddingHorizontal: 16 },
        card: {
            flexDirection: 'row', alignItems: 'center', paddingVertical: 16,
            paddingHorizontal: 16, marginBottom: 12, backgroundColor: theme.surfaceAlt,
            borderRadius: 16, borderWidth: 1, borderColor: theme.border,
        },
        iconBox: { width: 60, height: 60, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
        cardContent: { flex: 1, justifyContent: 'center' },
        cardRight: { alignItems: 'flex-end', justifyContent: 'center' },
        levelBadge: { borderWidth: 1.5, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, marginBottom: 4 },
        levelText: { fontSize: 10, fontWeight: '800' },
        name: { fontSize: 14, fontWeight: '800', color: theme.text, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
        itemCategory: { fontSize: 10, fontWeight: '700', color: theme.textSecondary, letterSpacing: 1.5, marginBottom: 6 },
        priceRow: { flexDirection: 'row', alignItems: 'center' },
        price: { fontSize: 12, fontWeight: '700', color: theme.text, letterSpacing: 0.5 },
        priceDisabled: { color: theme.buttonDisabledText },
        modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
        modalContent: {
            backgroundColor: theme.surface, borderTopLeftRadius: 8, borderTopRightRadius: 8,
            maxHeight: height * 0.92, minHeight: height * 0.75,
        },
        modalCloseIcon: {
            position: 'absolute', top: 16, right: 16, zIndex: 10,
            backgroundColor: theme.surface, borderRadius: 20, padding: 8,
        },
        modalImageContainer: { width: '100%', height: width * 0.8, justifyContent: 'center', alignItems: 'center' },
        modalDetails: { padding: 24 },
        modalCategory: { fontSize: 10, fontWeight: '700', color: theme.textSecondary, letterSpacing: 2, marginBottom: 8 },
        modalName: { fontSize: 20, fontWeight: '800', color: theme.text, letterSpacing: 1, marginBottom: 16, textTransform: 'uppercase' },
        modalLevelBadge: { borderWidth: 2, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
        modalLevelText: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
        modalDescription: { fontSize: 14, fontWeight: '500', color: theme.textMuted, lineHeight: 22, marginBottom: 32 },
        modalPriceRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 24 },
        modalPrice: { fontSize: 22, fontWeight: '300', color: theme.text, letterSpacing: -0.5 },
        modalPriceNote: { fontSize: 11, fontWeight: '500', color: '#CC0000', marginLeft: 12 },
        buyButton: { backgroundColor: theme.buttonBg, paddingVertical: 16, alignItems: 'center', borderRadius: 4, marginBottom: 24 },
        buyButtonDisabled: { backgroundColor: theme.buttonDisabledBg },
        buyButtonText: { color: theme.buttonText, fontSize: 12, fontWeight: '700', letterSpacing: 2 },
        buyButtonTextDisabled: { color: theme.buttonDisabledText },
        modalLinkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
        modalLinkText: { fontSize: 13, fontWeight: '600', color: theme.text, marginLeft: 8, textDecorationLine: 'underline', letterSpacing: 0.5 },
    });
