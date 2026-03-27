import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Animated,
    Share,
    Modal,
    ScrollView,
    TextInput,
    Alert,
    DeviceEventEmitter,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../utils/supabaseClient';
import { Feather } from '@expo/vector-icons';
import {
    getButtonColor,
    getBackgroundColor,
} from '../utils/gameLogic';
import { registerForPushNotificationsAsync, scheduleDailyReminders } from '../utils/notificationService';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { trackAdWatched } from '../utils/telemetry';
// AdMob — only available in development builds, not in Expo Go
let RewardedAd: any = null;
let RewardedAdEventType: any = null;
let AdEventType: any = null;
let ADS_AVAILABLE = false;
try {
    const ads = require('react-native-google-mobile-ads');
    RewardedAd = ads.RewardedAd;
    RewardedAdEventType = ads.RewardedAdEventType;
    AdEventType = ads.AdEventType;
    ADS_AVAILABLE = true;
} catch (e) {
    // Native module not available (Expo Go) — will fallback to simulation
}

// Use your real ad unit ID
const REWARDED_AD_UNIT_ID = 'ca-app-pub-2998281942732349/2753718741';

const { width } = Dimensions.get('window');
const BUTTON_SIZE = Math.min(width * 0.55, 200);

const NUM_SPARKLES = 8;
const SPARKLE_SYMBOLS = ['✦', '✧', '★', '✦', '✧', '★', '✦', '✧'];
const STAR_SYMBOLS = ['✦', '✧', '★', '✦', '✧', '★', '✦', '✧'];
const SNOWFLAKE_SYMBOLS = ['❄', '❆', '✧', '❄', '❆', '✧', '❄', '❆'];
const LIGHTNING_SYMBOLS = ['⚡', '⚡', '✦', '⚡', '⚡', '✦', '⚡', '⚡'];

const NUM_EMBERS = 12;
const NUM_LIFE_SPARKLES = 10;
const NUM_CRIT_PARTICLES = 8;
const NUM_FROST_PARTICLES = 8;
const NUM_RET_PARTICLES = 6;

export default function GameScreen() {
    const { t, tf } = useLanguage();
    const { theme } = useTheme();
    const styles = useMemo(() => createStyles(theme), [theme]);
    const [gameState, setGameState] = useState({ count: 0, safetyProb: 100, exploded: false });
    const [totalCoins, setTotalCoins] = useState(0);
    const [personalBest, setPersonalBest] = useState(0);
    const [tutorialStep, setTutorialStep] = useState(0);
    const tutorialFadeAnim = useRef(new Animated.Value(0)).current;
    const tutorialCardAnim = useRef(new Animated.Value(0)).current;

    // Leaderboard state
    const [leaderboard, setLeaderboard] = useState<{ username: string; current_presses: number }[]>([]);
    const [totalPlayers, setTotalPlayers] = useState(0);
    const [targetScores, setTargetScores] = useState({ top10: 0, top25: 0, top40: 0, top60: 0, top80: 0 });
    const [userRank, setUserRank] = useState<number | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [showNoPressesModal, setShowNoPressesModal] = useState(false);
    const [myUsername, setMyUsername] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [leaderboardTab, setLeaderboardTab] = useState<'TODAY' | 'ALL TIME'>('TODAY');
    const [allTimeLeaderboard, setAllTimeLeaderboard] = useState<{ username: string; personal_best: number; personal_best_date: string }[]>([]);

    const [userAllTimeRank, setUserAllTimeRank] = useState<number | null>(null);
    const [serverSearchResults, setServerSearchResults] = useState<any[]>([]);
    const [isSearchingServer, setIsSearchingServer] = useState(false);

    // Inventory state
    const [inventory, setInventory] = useState({
        item_lives: 0,
        max_item_lives: 2,
        item_shields: 0,
        max_item_shields: 0,
        item_freezes: 0,
        max_item_freezes: 0,
        upgrade_safety_retention: 0,
        upgrade_double_press: 0,
        upgrade_luck_start: 0,
    });

    // Fetch leaderboard from Supabase
    const fetchLeaderboard = useCallback(async () => {
        // Daily
        const { data, error } = await supabase.rpc('get_leaderboard');
        if (error) {
            console.warn('Failed to fetch leaderboard:', error.message);
        } else if (data) {
            setLeaderboard(data.players || []);
            setTotalPlayers(data.total_players || 0);
            setTargetScores({
                top10: data.top_10_target || 0,
                top25: data.top_25_target || 0,
                top40: data.top_40_target || 0,
                top60: data.top_60_target || 0,
                top80: data.top_80_target || 0,
            });
        }

        // All-time
        const { data: allTimeData, error: allTimeError } = await supabase.rpc('get_alltime_leaderboard');
        if (allTimeError) {
            console.warn('Failed to fetch all-time:', allTimeError.message);
        } else if (allTimeData) {
            setAllTimeLeaderboard(allTimeData || []);
        }
    }, []);

    // Compute user's rank position among ALL players (real + bots) via RPC
    const computeUserRank = useCallback(async (pressCount: number, safety: number, currentTotalPlayers: number) => {
        if (pressCount <= 0) {
            setUserRank(currentTotalPlayers + 1);
            return;
        }
        const { data, error } = await supabase.rpc('compute_user_rank', {
            p_presses: pressCount,
            p_safety: safety,
        });
        if (error) {
            console.warn('Failed to compute rank:', error.message);
            return;
        }
        setUserRank(data);
    }, []);

    const fetchUserAllTimeRank = useCallback(async (myBest: number) => {
        try {
            const { data, error } = await supabase.rpc('compute_alltime_user_rank', {
                p_personal_best: myBest
            });
            if (error) {
                console.warn('Failed to fetch all-time rank:', error.message);
                return;
            }
            setUserAllTimeRank(data);
        } catch (e) {
            console.warn('Exception in fetch all-time rank:', e);
        }
    }, []);

    // Determine active tier from real rank position
    let activeTier = 'UNRANKED';
    let dailyCoins = 0;
    if (gameState.count > 0 && userRank !== null && totalPlayers > 0) {
        if (userRank === 1) { activeTier = 'RANK 1'; dailyCoins = 500; }
        else if (userRank <= Math.ceil(totalPlayers * 0.10)) { activeTier = 'TOP 10%'; dailyCoins = 400; }
        else if (userRank <= Math.ceil(totalPlayers * 0.25)) { activeTier = 'TOP 25%'; dailyCoins = 300; }
        else if (userRank <= Math.ceil(totalPlayers * 0.40)) { activeTier = 'TOP 40%'; dailyCoins = 220; }
        else if (userRank <= Math.ceil(totalPlayers * 0.60)) { activeTier = 'TOP 60%'; dailyCoins = 160; }
        else if (userRank <= Math.ceil(totalPlayers * 0.80)) { activeTier = 'TOP 80%'; dailyCoins = 120; }
        else { activeTier = 'TOP 100%'; dailyCoins = 100; }
    }

    const [adCooldownRemaining, setAdCooldownRemaining] = useState(0);
    const [lastAdWatchTime, setLastAdWatchTime] = useState<number | null>(null);
    const rewardedAdRef = useRef<any>(null);
    const rewardedAdUnsubsRef = useRef<Array<() => void>>([]);
    const isRewardedAdLoadedRef = useRef(false);
    const isRewardedAdLoadingRef = useRef(false);

    // Notifications Registration & Dynamic Scheduling
    useEffect(() => {
        // Register token (requests permissions if none)
        registerForPushNotificationsAsync().catch(e => console.log('Push warning:', e));
    }, []);

    useEffect(() => {
        // Schedule next 60 days, excluding today if we already pressed
        if (hasLoadedRef.current) {
            scheduleDailyReminders(gameState.count > 0).catch(e => console.log('Schedule warning:', e));
        }
    }, [gameState.count]);

    // Ad Cooldown Timer
    useEffect(() => {
        const interval = setInterval(() => {
            if (lastAdWatchTime) {
                const now = Date.now();
                const oneHour = 60 * 60 * 1000;
                if (now - lastAdWatchTime < oneHour) {
                    setAdCooldownRemaining(Math.floor((oneHour - (now - lastAdWatchTime)) / 1000));
                } else {
                    setAdCooldownRemaining(0);
                    setLastAdWatchTime(null);
                }
            } else {
                setAdCooldownRemaining(0);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lastAdWatchTime]);

    // Load profile data + leaderboard on mount
    const hasLoadedRef = useRef(false);
    const [hasLoaded, setHasLoaded] = useState(false);

    const loadFromSupabase = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase.from('profiles').select('total_coins, personal_best, username, current_presses, current_safety, item_lives, max_item_lives, item_shields, max_item_shields, item_freezes, max_item_freezes, upgrade_safety_retention, upgrade_double_press, upgrade_luck_start, last_ad_watch_time, is_exploded').eq('id', user.id).single();
        if (data) {
            setMyUsername(data.username || '');
            setTotalCoins(data.total_coins);
            AsyncStorage.setItem('totalCoins', String(data.total_coins));

            if (data.last_ad_watch_time) {
                const dbWatchTime = new Date(data.last_ad_watch_time).getTime();
                setLastAdWatchTime(dbWatchTime);
            }

            setInventory({
                item_lives: data.item_lives || 0,
                max_item_lives: data.max_item_lives || 2,
                item_shields: data.item_shields || 0,
                max_item_shields: data.max_item_shields || 0,
                item_freezes: data.item_freezes || 0,
                max_item_freezes: data.max_item_freezes || 0,
                upgrade_safety_retention: data.upgrade_safety_retention || 0,
                upgrade_double_press: data.upgrade_double_press || 0,
                upgrade_luck_start: data.upgrade_luck_start || 0,
            });
            setPersonalBest(prev => {
                const best = Math.max(prev, data.personal_best ?? 0);
                AsyncStorage.setItem('personalBest', String(best));
                if (best > (data.personal_best ?? 0) && user) {
                    supabase.from('profiles').update({ personal_best: best }).eq('id', user.id)
                        .then(({ error }) => {
                            if (error) console.warn('Failed to sync personal_best:', error.message);
                        });
                }
                fetchUserAllTimeRank(best);
                return best;
            });
            // Restore game state from Supabase
            if (data.is_exploded) {
                setGameState({
                    count: 0,
                    safetyProb: data.current_safety || 100,
                    exploded: true,
                });
            } else if ((data.current_presses ?? 0) > 0) {
                setGameState(prev => ({
                    ...prev,
                    count: data.current_presses,
                    safetyProb: data.current_safety ?? 100,
                }));
            } else {
                setGameState(prev => ({
                    ...prev,
                    count: 0,
                    safetyProb: 100 + (data.upgrade_luck_start || 0) * 6,
                }));
            }
        }
        hasLoadedRef.current = true;
        setHasLoaded(true);
    }, [fetchUserAllTimeRank]);

    // Server-side search effect
    useEffect(() => {
        if (searchQuery.trim().length === 0) {
            setServerSearchResults([]);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setIsSearchingServer(true);
            try {
                // Find top matches by username across all 3 tables via RPC (bypasses RLS hiding bots)
                const { data, error } = await supabase.rpc('search_players', {
                    p_query: searchQuery.trim()
                });

                if (error) {
                    console.warn('Search RPC error:', error.message);
                    setServerSearchResults([]);
                    setIsSearchingServer(false);
                    return;
                }

                if (data && data.length > 0) {
                    const results = await Promise.all(data.map(async (player: any) => {
                        let todayRank = null;
                        let allTimeRank = null;

                        // Today rank
                        if (player.current_presses > 0) {
                            const { data: rankData } = await supabase.rpc('compute_user_rank', {
                                p_presses: player.current_presses,
                                p_safety: player.current_safety || 100
                            });
                            todayRank = rankData;
                        }

                        // All time rank
                        if (player.personal_best > 0) {
                            const { data: atRankData } = await supabase.rpc('compute_alltime_user_rank', {
                                p_personal_best: player.personal_best
                            });
                            allTimeRank = atRankData;
                        }

                        return {
                            ...player,
                            todayRank,
                            allTimeRank
                        };
                    }));

                    setServerSearchResults(results);
                } else {
                    setServerSearchResults([]);
                }
            } catch (error) {
                console.warn('Search error:', error);
            }
            setIsSearchingServer(false);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    // Countdown to midnight Spain time (23:00 UTC)
    const [countdown, setCountdown] = useState('');
    const dayResetTriggeredRef = useRef(false);
    useEffect(() => {
        const updateCountdown = () => {
            const now = new Date();
            const utcH = now.getUTCHours();
            const utcM = now.getUTCMinutes();
            const utcS = now.getUTCSeconds();
            // Seconds since midnight UTC
            const nowSecs = utcH * 3600 + utcM * 60 + utcS;
            // Target: 23:00 UTC = 82800 seconds
            const target = 23 * 3600;
            let diff = target - nowSecs;
            if (diff <= 0) {
                // Day just reset — trigger re-fetch from Supabase
                if (!dayResetTriggeredRef.current) {
                    dayResetTriggeredRef.current = true;
                    // Wait 5s for the pg_cron job to finish, then reload everything
                    setTimeout(() => {
                        loadFromSupabase();
                        fetchLeaderboard();
                    }, 5000);
                }
                diff += 86400; // wrap to next day
            } else {
                // Reset the flag so it triggers again next midnight
                dayResetTriggeredRef.current = false;
            }
            const h = Math.floor(diff / 3600);
            const m = Math.floor((diff % 3600) / 60);
            const s = diff % 60;
            setCountdown(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
        };
        updateCountdown();
        const timer = setInterval(updateCountdown, 1000);
        return () => clearInterval(timer);
    }, [loadFromSupabase, fetchLeaderboard]);

    useEffect(() => {
        // Load from AsyncStorage first (fast)
        AsyncStorage.getItem('totalCoins').then((val) => {
            if (val) setTotalCoins(parseInt(val, 10));
        });
        AsyncStorage.getItem('personalBest').then((val) => {
            if (val) setPersonalBest(parseInt(val, 10));
        });

        loadFromSupabase();
        fetchLeaderboard();

        // Auto-refresh leaderboard every 5 seconds
        const leaderboardInterval = setInterval(() => {
            fetchLeaderboard();
        }, 5000);

        // Listen for store purchases
        const sub = DeviceEventEmitter.addListener('inventoryUpdated', () => {
            loadFromSupabase();
        });

        return () => {
            clearInterval(leaderboardInterval);
            sub.remove();
        };
    }, [fetchLeaderboard, loadFromSupabase]);

    // Debounced sync: wait 1s after last press, sync immediately on explosion (count=0)
    const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => {
        // Skip sync until initial data is loaded from Supabase
        if (!hasLoadedRef.current) return;

        const doSync = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            await supabase.from('profiles')
                .update({
                    current_presses: gameState.count,
                    current_safety: gameState.safetyProb,
                    last_press_time: new Date().toISOString(),
                    is_exploded: gameState.exploded && inventory.item_lives === 0,
                })
                .eq('id', user.id);
            computeUserRank(gameState.count, gameState.safetyProb, totalPlayers);
        };

        // On explosion (0), sync immediately
        if (gameState.count === 0) {
            if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
            doSync();
        } else {
            // Debounce: wait 1s after last press
            if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
            syncTimerRef.current = setTimeout(() => {
                doSync();
            }, 1000);
        }

        return () => {
            if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gameState.count, gameState.exploded]);

    // Sparkle particle system
    const sparkleAnims = useRef(
        Array.from({ length: NUM_SPARKLES }, () => new Animated.Value(0))
    ).current;
    const sparkleAngles = useRef(
        Array.from({ length: NUM_SPARKLES }, (_, i) => (i / NUM_SPARKLES) * 360 + (Math.random() * 30 - 15))
    ).current;

    // State to determine which sparkle type to render on next click
    const [useStarSparkles, setUseStarSparkles] = useState(false);

    const triggerSparkles = useCallback((isProtectedByLuckStart: boolean) => {
        setUseStarSparkles(isProtectedByLuckStart);
        sparkleAngles.forEach((_, i) => {
            sparkleAngles[i] = (i / NUM_SPARKLES) * 360 + (Math.random() * 40 - 20);
        });
        sparkleAnims.forEach((anim) => {
            anim.setValue(0);
            Animated.timing(anim, {
                toValue: 1,
                duration: 900,
                useNativeDriver: true,
            }).start();
        });
    }, [sparkleAnims, sparkleAngles]);

    // === EXPLOSION FX ===
    // Screen shake
    const shakeAnim = useRef(new Animated.Value(0)).current;
    // White flash
    const flashAnim = useRef(new Animated.Value(0)).current;
    // Shockwave ring
    const shockwaveAnim = useRef(new Animated.Value(0)).current;
    // Ember particles
    const emberAnims = useRef(
        Array.from({ length: NUM_EMBERS }, () => new Animated.Value(0))
    ).current;

    // Shield Shard particles (increased to 10)
    const NUM_SHARDS = 10;
    const shardAnims = useRef(
        Array.from({ length: NUM_SHARDS }, () => new Animated.Value(0))
    ).current;
    const shardAngles = useRef(
        Array.from({ length: NUM_SHARDS }, (_, i) => (i / NUM_SHARDS) * 360 + (Math.random() * 20 - 10))
    ).current;
    const [showShieldText, setShowShieldText] = useState(false);
    const shieldTextAnim = useRef(new Animated.Value(0)).current;

    // Ice Shard particles
    const NUM_ICE_SHARDS = 10;
    const iceShardAnims = useRef(
        Array.from({ length: NUM_ICE_SHARDS }, () => new Animated.Value(0))
    ).current;
    const iceShardAngles = useRef(
        Array.from({ length: NUM_ICE_SHARDS }, (_, i) => (i / NUM_ICE_SHARDS) * 360 + (Math.random() * 20 - 10))
    ).current;
    // Ice frost mist + snowflake particles
    const [showIceText, setShowIceText] = useState(false);
    const iceTextAnim = useRef(new Animated.Value(0)).current;
    const frostMistAnim = useRef(new Animated.Value(0)).current;
    const frostParticleAnims = useRef(
        Array.from({ length: NUM_FROST_PARTICLES }, () => new Animated.Value(0))
    ).current;
    const frostParticleAngles = useRef(
        Array.from({ length: NUM_FROST_PARTICLES }, (_, i) => (i / NUM_FROST_PARTICLES) * 360 + (Math.random() * 20 - 10))
    ).current;

    // Life → Phoenix Pulse effects
    const lifeShockwaveAnim = useRef(new Animated.Value(0)).current;
    const lifeFlashAnim = useRef(new Animated.Value(0)).current;
    const [showLifeText, setShowLifeText] = useState(false);
    const lifeTextAnim = useRef(new Animated.Value(0)).current;
    const lifeSparkleAnims = useRef(
        Array.from({ length: NUM_LIFE_SPARKLES }, () => new Animated.Value(0))
    ).current;
    const lifeSparkleAngles = useRef(
        Array.from({ length: NUM_LIFE_SPARKLES }, (_, i) => (i / NUM_LIFE_SPARKLES) * 360 + (Math.random() * 25 - 12))
    ).current;

    // Critical Hit → Lightning Strike effects
    const critShockwaveAnim = useRef(new Animated.Value(0)).current;
    const critFlashAnim = useRef(new Animated.Value(0)).current;
    const critParticleAnims = useRef(
        Array.from({ length: NUM_CRIT_PARTICLES }, () => new Animated.Value(0))
    ).current;
    const critParticleAngles = useRef(
        Array.from({ length: NUM_CRIT_PARTICLES }, (_, i) => (i / NUM_CRIT_PARTICLES) * 360 + (Math.random() * 25 - 12))
    ).current;
    const counterBounceAnim = useRef(new Animated.Value(1)).current;

    // Safety Retention → Emerald Shield effects
    const retGlowAnim = useRef(new Animated.Value(0)).current;
    const retParticleAnims = useRef(
        Array.from({ length: NUM_RET_PARTICLES }, () => new Animated.Value(0))
    ).current;
    const retParticleAngles = useRef(
        Array.from({ length: NUM_RET_PARTICLES }, (_, i) => (i / NUM_RET_PARTICLES) * 360 + (Math.random() * 20 - 10))
    ).current;

    const [amberActive, setAmberActive] = useState(false);
    const emberSeeds = useRef(
        Array.from({ length: NUM_EMBERS }, () => ({
            xDrift: (Math.random() - 0.5) * 120,
            delay: Math.random() * 200,
            duration: 1200 + Math.random() * 800,
            size: 6 + Math.random() * 8,
        }))
    ).current;

    const triggerExplosion = useCallback(() => {
        // Haptic: triple burst
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 100);
        setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 200);

        // Screen shake: rapid left-right oscillation
        shakeAnim.setValue(0);
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 1, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -1, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0.7, duration: 40, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -0.7, duration: 40, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0.4, duration: 35, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -0.3, duration: 35, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 30, useNativeDriver: true }),
        ]).start();

        // White flash: bright then fade
        flashAnim.setValue(1);
        Animated.timing(flashAnim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
        }).start();

        // Shockwave ring expanding outward
        shockwaveAnim.setValue(0);
        Animated.timing(shockwaveAnim, {
            toValue: 1,
            duration: 1100,
            useNativeDriver: true,
        }).start();

        // Ember particles: randomize seeds and fire
        emberSeeds.forEach((seed) => {
            seed.xDrift = (Math.random() - 0.5) * 140;
            seed.delay = Math.random() * 250;
            seed.duration = 1200 + Math.random() * 1000;
            seed.size = 5 + Math.random() * 10;
        });
        emberAnims.forEach((anim, i) => {
            anim.setValue(0);
            Animated.sequence([
                Animated.delay(emberSeeds[i].delay),
                Animated.timing(anim, {
                    toValue: 1,
                    duration: emberSeeds[i].duration,
                    useNativeDriver: true,
                }),
            ]).start();
        });
    }, [shakeAnim, flashAnim, shockwaveAnim, emberAnims, emberSeeds]);

    // Animated press effect — translateY to simulate pushing the button down
    const pressAnim = useRef(new Animated.Value(0)).current;

    // Animated heart effect when a life is used
    const lifeAnim = useRef(new Animated.Value(0)).current;

    // Animated shield effect on the right column when a shield is used
    const shieldAnim = useRef(new Animated.Value(0)).current;

    // Animated effect for the shield dome breaking over the button
    const shieldBreakAnim = useRef(new Animated.Value(0)).current;
    const [isShieldBreaking, setIsShieldBreaking] = useState(false);

    // Animated effect for the ice breaking
    const iceBreakAnim = useRef(new Animated.Value(0)).current;
    const [isIceBreaking, setIsIceBreaking] = useState(false);

    // Freeze Mechanic state
    const [freezeActiveClicks, setFreezeActiveClicks] = useState(0);

    // Critical Hit (Double Press) state
    const [isCriticalHit, setIsCriticalHit] = useState(false);
    const critAnim = useRef(new Animated.Value(0)).current;

    // Safety Retention state
    const [isSafetyRetained, setIsSafetyRetained] = useState(false);
    const retAnim = useRef(new Animated.Value(0)).current;

    const handlePress = useCallback(() => {
        let shieldUsed = false;

        setGameState(prev => {
            if (prev.exploded) return prev;

            const isFrozen = freezeActiveClicks > 0;
            const isProtected = isFrozen;

            const currentExplosionRisk = 100 - prev.safetyProb;
            const willExplode = !isProtected && Math.random() < currentExplosionRisk / 100;

            if (willExplode && inventory.item_shields <= 0) {
                // True explosion
                triggerExplosion();
                return { ...prev, count: 0, exploded: true };
            } else {
                // Either successful press OR saved by shield
                if (willExplode && inventory.item_shields > 0) {
                    shieldUsed = true;
                }

                // Calculate normal drop
                let newSafety = prev.safetyProb;
                if (!isProtected) {
                    // Safety Retention calculation
                    const retainChance = inventory.upgrade_safety_retention * 0.06; // 6% per level
                    const isRetained = Math.random() < retainChance;

                    if (isRetained) {
                        setIsSafetyRetained(true);
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        retAnim.setValue(0);
                        Animated.sequence([
                            Animated.timing(retAnim, {
                                toValue: 1,
                                duration: 150,
                                useNativeDriver: true,
                            }),
                            Animated.timing(retAnim, {
                                toValue: 2,
                                duration: 500,
                                useNativeDriver: true,
                            })
                        ]).start(() => setIsSafetyRetained(false));
                        // Emerald glow ring
                        retGlowAnim.setValue(0);
                        Animated.timing(retGlowAnim, {
                            toValue: 1,
                            duration: 600,
                            useNativeDriver: true,
                        }).start();
                        // Emerald sparkle particles
                        retParticleAnims.forEach(anim => anim.setValue(0));
                        Animated.stagger(30, retParticleAnims.map(anim =>
                            Animated.timing(anim, {
                                toValue: 1,
                                duration: 700 + Math.random() * 300,
                                useNativeDriver: true,
                            })
                        )).start();
                        // newSafety remains prev.safetyProb
                    } else {
                        const randomDropFactor = 0.01 + Math.random() * 0.09;
                        const newSafetyUnrounded = prev.safetyProb - (prev.safetyProb * randomDropFactor);
                        newSafety = Math.round(newSafetyUnrounded);
                    }
                }

                // Critical Hit calculation
                const critChance = inventory.upgrade_double_press * 0.06; // 6% per level
                const isCritical = Math.random() < critChance;

                triggerSparkles(prev.safetyProb > 100);

                const countIncrement = isCritical ? 2 : 1;
                const newCount = prev.count + countIncrement;

                if (isCritical) {
                    setIsCriticalHit(true);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 80);
                    critAnim.setValue(0);
                    Animated.sequence([
                        Animated.timing(critAnim, {
                            toValue: 1,
                            duration: 150,
                            useNativeDriver: true,
                        }),
                        Animated.timing(critAnim, {
                            toValue: 2,
                            duration: 500,
                            useNativeDriver: true,
                        })
                    ]).start(() => setIsCriticalHit(false));
                    // Purple shockwave ring
                    critShockwaveAnim.setValue(0);
                    Animated.timing(critShockwaveAnim, {
                        toValue: 1,
                        duration: 500,
                        useNativeDriver: true,
                    }).start();
                    // Purple flash on button
                    critFlashAnim.setValue(1);
                    Animated.timing(critFlashAnim, {
                        toValue: 0,
                        duration: 300,
                        useNativeDriver: true,
                    }).start();
                    // Lightning particles
                    critParticleAnims.forEach(anim => anim.setValue(0));
                    Animated.stagger(20, critParticleAnims.map(anim =>
                        Animated.timing(anim, {
                            toValue: 1,
                            duration: 500 + Math.random() * 200,
                            useNativeDriver: true,
                        })
                    )).start();
                    // Counter bounce
                    counterBounceAnim.setValue(1);
                    Animated.sequence([
                        Animated.timing(counterBounceAnim, { toValue: 1.35, duration: 100, useNativeDriver: true }),
                        Animated.timing(counterBounceAnim, { toValue: 0.95, duration: 80, useNativeDriver: true }),
                        Animated.timing(counterBounceAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
                    ]).start();
                }

                // Personal best no longer updates live. It updates at midnight via Supabase cron job.

                return {
                    count: newCount,
                    safetyProb: newSafety,
                    exploded: false,
                };
            }
        });

        if (freezeActiveClicks > 0) {
            setFreezeActiveClicks(prev => prev - 1);
            if (freezeActiveClicks === 1) {
                setIsIceBreaking(true);

                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 100);

                iceBreakAnim.setValue(0);
                Animated.sequence([
                    Animated.timing(iceBreakAnim, {
                        toValue: 1,
                        duration: 50,
                        useNativeDriver: true,
                    }),
                    Animated.timing(iceBreakAnim, {
                        toValue: 2,
                        duration: 400,
                        useNativeDriver: true,
                    })
                ]).start();

                // Frost mist expanding glow
                frostMistAnim.setValue(0);
                Animated.timing(frostMistAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }).start();

                // Snowflake particles
                frostParticleAnims.forEach(anim => anim.setValue(0));
                Animated.stagger(25, frostParticleAnims.map(anim =>
                    Animated.timing(anim, {
                        toValue: 1,
                        duration: 800 + Math.random() * 400,
                        useNativeDriver: true,
                    })
                )).start();

                // THAW! text
                setShowIceText(true);
                iceTextAnim.setValue(0);
                Animated.sequence([
                    Animated.timing(iceTextAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
                    Animated.timing(iceTextAnim, { toValue: 2, duration: 500, useNativeDriver: true })
                ]).start(() => setShowIceText(false));

                iceShardAnims.forEach(anim => anim.setValue(0));
                Animated.stagger(15, iceShardAnims.map(anim =>
                    Animated.timing(anim, {
                        toValue: 1,
                        duration: 700 + Math.random() * 400,
                        useNativeDriver: true,
                    })
                )).start(() => {
                    setIsIceBreaking(false);
                });
            }
        }

        if (shieldUsed) {
            // Deduct shield locally
            const newShields = inventory.item_shields - 1;
            setInventory(prev => ({ ...prev, item_shields: newShields }));

            // Deduct shield in DB
            supabase.auth.getUser().then(({ data: { user } }) => {
                if (user) {
                    supabase.from('profiles').update({ item_shields: newShields }).eq('id', user.id).then();
                }
            });

            // Shield animation — Electric Shatter
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 80);

            // Mini screen shake
            shakeAnim.setValue(0);
            Animated.sequence([
                Animated.timing(shakeAnim, { toValue: 0.5, duration: 30, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: -0.5, duration: 30, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: 0.3, duration: 25, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: -0.2, duration: 25, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: 0, duration: 20, useNativeDriver: true }),
            ]).start();

            // Side icon animation
            Animated.sequence([
                Animated.timing(shieldAnim, {
                    toValue: 1,
                    duration: 150,
                    useNativeDriver: false,
                }),
                Animated.timing(shieldAnim, {
                    toValue: 0,
                    duration: 400,
                    useNativeDriver: false,
                })
            ]).start();

            // "SHIELD!" text overlay
            setShowShieldText(true);
            shieldTextAnim.setValue(0);
            Animated.sequence([
                Animated.timing(shieldTextAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
                Animated.timing(shieldTextAnim, { toValue: 2, duration: 500, useNativeDriver: true })
            ]).start(() => setShowShieldText(false));

            // Electric shatter: 10 high-speed shards flying outwards
            setIsShieldBreaking(true);

            shardAnims.forEach(anim => anim.setValue(0));
            Animated.stagger(15, shardAnims.map(anim =>
                Animated.timing(anim, {
                    toValue: 1,
                    duration: 700 + Math.random() * 500,
                    useNativeDriver: true,
                })
            )).start(() => {
                setIsShieldBreaking(false);
            });

            // Electric flash ring — triple pulse
            shieldBreakAnim.setValue(0);
            Animated.sequence([
                Animated.timing(shieldBreakAnim, { toValue: 0.5, duration: 40, useNativeDriver: true }),
                Animated.timing(shieldBreakAnim, { toValue: 0.2, duration: 40, useNativeDriver: true }),
                Animated.timing(shieldBreakAnim, { toValue: 1, duration: 40, useNativeDriver: true }),
                Animated.timing(shieldBreakAnim, { toValue: 2, duration: 350, useNativeDriver: true })
            ]).start();
        }

    }, [triggerSparkles, triggerExplosion, inventory.item_shields, shieldAnim, shieldBreakAnim, shardAnims, freezeActiveClicks, iceBreakAnim, iceShardAnims]);

    const handleUseFreeze = useCallback(() => {
        if (inventory.item_freezes > 0 && freezeActiveClicks === 0 && !gameState.exploded) {
            // Deduct freeze locally
            const newFreezes = inventory.item_freezes - 1;
            setInventory(prev => ({ ...prev, item_freezes: newFreezes }));

            // Sync with DB
            supabase.auth.getUser().then(({ data: { user } }) => {
                if (user) {
                    supabase.from('profiles').update({ item_freezes: newFreezes }).eq('id', user.id).then();
                }
            });

            // Activate freeze for 1 press
            setFreezeActiveClicks(1);

            // Give a haptic feedback
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    }, [inventory.item_freezes, freezeActiveClicks, gameState.exploded]);

    const handleUseLife = useCallback(async () => {
        if (inventory.item_lives > 0) {
            // Deduct life locally, but refill shields and freezes to their max purchased level
            const newLives = inventory.item_lives - 1;
            const newShields = inventory.max_item_shields;
            const newFreezes = inventory.max_item_freezes;

            setInventory(prev => ({
                ...prev,
                item_lives: newLives,
                item_shields: newShields,
                item_freezes: newFreezes
            }));

            // Sync with DB
            const newSafety = 100 + inventory.upgrade_luck_start * 6;
            supabase.auth.getUser().then(({ data: { user } }) => {
                if (user) {
                    supabase.from('profiles').update({
                        item_lives: newLives,
                        item_shields: newShields,
                        item_freezes: newFreezes,
                        is_exploded: false,
                        current_presses: 0,
                        current_safety: newSafety,
                    }).eq('id', user.id).then();
                }
            });

            // Phoenix Pulse: Haptic burst
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 100);
            setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 200);

            // Heart icon animation (keep existing)
            Animated.sequence([
                Animated.timing(lifeAnim, {
                    toValue: 1,
                    duration: 150,
                    useNativeDriver: false,
                }),
                Animated.timing(lifeAnim, {
                    toValue: 0,
                    duration: 400,
                    useNativeDriver: false,
                })
            ]).start();

            // Golden screen flash
            lifeFlashAnim.setValue(1);
            Animated.timing(lifeFlashAnim, {
                toValue: 0,
                duration: 500,
                useNativeDriver: true,
            }).start();

            // Golden shockwave ring
            lifeShockwaveAnim.setValue(0);
            Animated.timing(lifeShockwaveAnim, {
                toValue: 1,
                duration: 700,
                useNativeDriver: true,
            }).start();

            // "REVIVE!" text
            setShowLifeText(true);
            lifeTextAnim.setValue(0);
            Animated.sequence([
                Animated.timing(lifeTextAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
                Animated.timing(lifeTextAnim, { toValue: 2, duration: 600, useNativeDriver: true })
            ]).start(() => setShowLifeText(false));

            // Golden sparkle particles
            lifeSparkleAnims.forEach(anim => anim.setValue(0));
            Animated.stagger(30, lifeSparkleAnims.map(anim =>
                Animated.timing(anim, {
                    toValue: 1,
                    duration: 700 + Math.random() * 400,
                    useNativeDriver: true,
                })
            )).start();

            // Reset game state, applying Luck Start bonus
            setGameState({ count: 0, safetyProb: 100 + inventory.upgrade_luck_start * 6, exploded: false });
            pressAnim.setValue(0);
        }
    }, [inventory.item_lives, inventory.max_item_shields, inventory.max_item_freezes, inventory.upgrade_luck_start, pressAnim]);

    const resetRewardedAd = useCallback(() => {
        rewardedAdUnsubsRef.current.forEach((unsubscribe) => {
            try {
                unsubscribe();
            } catch {
                // Ignore teardown errors from stale listeners
            }
        });
        rewardedAdUnsubsRef.current = [];
        rewardedAdRef.current = null;
        isRewardedAdLoadedRef.current = false;
        isRewardedAdLoadingRef.current = false;
    }, []);

    const preloadRewardedAd = useCallback(() => {
        if (!ADS_AVAILABLE) return;
        if (isRewardedAdLoadedRef.current || isRewardedAdLoadingRef.current) return;

        const rewarded = RewardedAd.createForAdRequest(REWARDED_AD_UNIT_ID);
        rewardedAdRef.current = rewarded;
        isRewardedAdLoadingRef.current = true;

        const unsubscribeLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
            isRewardedAdLoadedRef.current = true;
            isRewardedAdLoadingRef.current = false;
        });

        const unsubscribeError = rewarded.addAdEventListener(AdEventType.ERROR, (error: any) => {
            console.warn('Rewarded ad preload failed:', error);
            resetRewardedAd();
            setTimeout(() => {
                preloadRewardedAd();
            }, 3000);
        });

        rewardedAdUnsubsRef.current.push(unsubscribeLoaded, unsubscribeError);
        rewarded.load();
    }, [resetRewardedAd]);

    useEffect(() => {
        preloadRewardedAd();
        return () => {
            resetRewardedAd();
        };
    }, [preloadRewardedAd, resetRewardedAd]);

    const handleWatchAd = useCallback(async () => {
        const now = Date.now();
        const oneHour = 60 * 60 * 1000;

        try {
            const lastWatch = lastAdWatchTime || 0;

            if (now - lastWatch < oneHour) {
                const remaining = oneHour - (now - lastWatch);
                const minutes = Math.ceil(remaining / (60 * 1000));
                Alert.alert(
                    t('alert_cooldown_title'),
                    tf('alert_cooldown_msg', { minutes })
                );
                return;
            }

            const grantLife = async () => {
                const newLives = inventory.item_lives + 1;
                setInventory(prev => ({ ...prev, item_lives: newLives }));
                setLastAdWatchTime(now);

                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    await supabase.from('profiles').update({
                        item_lives: newLives,
                        last_ad_watch_time: new Date(now).toISOString(),
                        is_exploded: false
                    }).eq('id', user.id);
                }
            };

            if (!ADS_AVAILABLE) {
                // Fallback for Expo Go — simulate ad
                Alert.alert(
                    t('alert_watch_ad_title'),
                    t('alert_watch_ad_msg'),
                    [
                        { text: t('alert_claim'), onPress: grantLife },
                        { text: t('alert_cancel'), style: "cancel" }
                    ]
                );
                return;
            }

            if (!rewardedAdRef.current || !isRewardedAdLoadedRef.current) {
                preloadRewardedAd();
                Alert.alert(t('alert_ad_loading_title'), t('alert_ad_loading_msg'));
                return;
            }

            const rewarded = rewardedAdRef.current;
            let rewardGranted = false;

            const recycleAd = () => {
                resetRewardedAd();
                preloadRewardedAd();
            };

            const unsubscribeEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, async () => {
                if (rewardGranted) return;
                rewardGranted = true;
                trackAdWatched();
                await grantLife();
            });

            const unsubscribeClosed = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
                recycleAd();
            });

            const unsubscribeFailed = rewarded.addAdEventListener(AdEventType.ERROR, (error: any) => {
                console.warn('Ad failed while showing:', error);
                Alert.alert(t('alert_ad_unavailable_title'), t('alert_ad_unavailable_msg'));
                recycleAd();
            });

            rewardedAdUnsubsRef.current.push(unsubscribeEarned, unsubscribeClosed, unsubscribeFailed);
            isRewardedAdLoadedRef.current = false;
            rewarded.show();
        } catch (error) {
            console.error("Error with ad:", error);
            Alert.alert(t('alert_error'), t('alert_error_msg'));
            resetRewardedAd();
            preloadRewardedAd();
        }
    }, [inventory.item_lives, lastAdWatchTime, preloadRewardedAd, resetRewardedAd]);

    const handlePressIn = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        Animated.timing(pressAnim, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
        }).start();
    }, [pressAnim]);

    const handlePressOut = useCallback(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        Animated.timing(pressAnim, {
            toValue: 0,
            duration: 120,
            useNativeDriver: true,
        }).start();
    }, [pressAnim]);

    // Interpolate: when pressed, cap moves down 6px
    const capTranslateY = pressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, BUTTON_SIZE * 0.03],
    });

    const buttonColor = getButtonColor(gameState.count);
    const backgroundColor = getBackgroundColor(gameState.count);

    // Screen shake interpolation
    const shakeTranslateX = shakeAnim.interpolate({
        inputRange: [-1, 0, 1],
        outputRange: [-12, 0, 12],
    });

    const handleShare = async () => {
        try {
        let message = "Play Last Button with me! Will you explode or survive? 🔴\nhttps://play.google.com/store/apps/details?id=com.manuglezg.lastbutton";
        if (gameState.exploded) {
            message = "I just exploded on Last Button! 💥 Can you do better? 🔴\nhttps://play.google.com/store/apps/details?id=com.manuglezg.lastbutton";
        } else if (gameState.count > 0) {
            message = `I'm at ${gameState.count} presses on Last Button! The tension is real 🔴 Can you beat me?\nhttps://play.google.com/store/apps/details?id=com.manuglezg.lastbutton`;
        }

            await Share.share({ message });
        } catch (error: any) {
            console.log(error.message);
        }
    };

    return (
        <Animated.View style={[styles.container, { backgroundColor: theme.bg, transform: [{ translateX: shakeTranslateX }] }]}>
            {/* Absolute Help Button in the top left corner */}
            <TouchableOpacity
                style={styles.absoluteHelpButton}
                onPress={() => setTutorialStep(1)}
            >
                <Feather name="help-circle" size={24} color={theme.iconMuted} />
            </TouchableOpacity>

            {/* Absolute Personal Best right below the help button */}
            {(personalBest > 0 || gameState.count > 0) && (
                <View style={styles.absoluteBestContainer}>
                    <Text style={styles.absoluteBestLabel}>{t('game_best')}</Text>
                    <Text style={styles.absoluteBestValue}>
                        {gameState.exploded ? personalBest : Math.max(personalBest, gameState.count)}
                    </Text>
                </View>
            )}

            {/* Absolute Share Button in the top right corner */}
            <TouchableOpacity
                style={styles.absoluteShareButton}
                onPress={handleShare}
            >
                <Feather name="corner-up-right" size={24} color={theme.iconMuted} />
            </TouchableOpacity>



            {/* White flash overlay */}
            <Animated.View
                pointerEvents="none"
                style={[
                    styles.flashOverlay,
                    { opacity: flashAnim },
                ]}
            />
            {/* Golden flash overlay (Life Phoenix Pulse) */}
            <Animated.View
                pointerEvents="none"
                style={[
                    styles.flashOverlay,
                    { backgroundColor: 'rgba(212, 175, 55, 0.5)', opacity: lifeFlashAnim },
                ]}
            />
            {/* Central area */}
            <View style={styles.contentArea}>
                <View style={styles.counterSection}>
                    <Animated.Text style={[
                        styles.counterValue,
                        {
                            color: critAnim.interpolate({
                                inputRange: [0, 1, 2],
                                outputRange: [theme.text, '#BD10E0', theme.text]
                            }),
                            transform: [{ scale: counterBounceAnim }]
                        }
                    ]}>
                        {gameState.count}
                    </Animated.Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.counterLabel}>{t('game_presses')}</Text>
                        {hasLoaded && gameState.count === 0 && (
                            <TouchableOpacity onPress={() => setShowNoPressesModal(true)}>
                                <Feather name="alert-triangle" size={13} color="#F5A623" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* Ranking Module — Live Leaderboard */}
                <View style={styles.rankingContainer}>
                    <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 16 }}>
                        <Text style={{ position: 'absolute', left: 0, fontSize: 10, color: theme.textMuted, letterSpacing: 1, fontWeight: '400' }}>{countdown}</Text>
                        <Text style={[styles.rankingTitle, { marginBottom: 0 }]}>{t('game_daily_rewards')}</Text>
                        <View style={{ position: 'absolute', right: 0, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <TouchableOpacity
                                style={{ padding: 4 }}
                                onPress={() => setIsExpanded(!isExpanded)}
                            >
                                <Feather name={isExpanded ? 'minimize-2' : 'maximize-2'} size={12} color={theme.iconMuted} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{ padding: 4 }}
                                onPress={() => { fetchLeaderboard(); computeUserRank(gameState.count, gameState.safetyProb, totalPlayers); fetchUserAllTimeRank(personalBest); }}
                            >
                                <Feather name="refresh-cw" size={12} color={theme.iconMuted} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {!isExpanded && (
                        <>
                            {/* Rank 1 from real leaderboard */}
                            {(() => {
                                const player = leaderboard[0];
                                const isActive = activeTier === 'RANK 1';
                                return (
                                    <View style={styles.rankingRow}>
                                        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.rankingLabel, { flex: 1 }, isActive && styles.rankingActiveText]}>
                                            {t('game_rank1')}{player ? ` - ${player.username || '???'}` : ' - ---'}
                                        </Text>
                                        <View style={styles.rewardGroup}>
                                            <Text style={[styles.rankingTarget, isActive && styles.rankingActiveText]}>
                                                {player ? `${player.current_presses} P` : '- P'}
                                            </Text>
                                            <Text style={[styles.rankingValue, isActive && styles.rankingActiveText]}>
                                                500 C
                                            </Text>
                                        </View>
                                    </View>
                                );
                            })()}

                            {/* Percentile tiers */}
                            <View style={styles.rankingRow}>
                                <Text style={[styles.rankingLabel, activeTier === 'TOP 10%' && styles.rankingActiveText]}>{t('game_top10')}</Text>
                                <View style={styles.rewardGroup}>
                                    <Text style={[styles.rankingTarget, activeTier === 'TOP 10%' && styles.rankingActiveText]}>
                                        {totalPlayers >= 10 && targetScores.top10 > 0 ? `${targetScores.top10} P` : '- P'}
                                    </Text>
                                    <Text style={[styles.rankingValue, activeTier === 'TOP 10%' && styles.rankingActiveText]}>400 C</Text>
                                </View>
                            </View>
                            <View style={styles.rankingRow}>
                                <Text style={[styles.rankingLabel, activeTier === 'TOP 25%' && styles.rankingActiveText]}>{t('game_top25')}</Text>
                                <View style={styles.rewardGroup}>
                                    <Text style={[styles.rankingTarget, activeTier === 'TOP 25%' && styles.rankingActiveText]}>
                                        {totalPlayers >= 10 && targetScores.top25 > 0 ? `${targetScores.top25} P` : '- P'}
                                    </Text>
                                    <Text style={[styles.rankingValue, activeTier === 'TOP 25%' && styles.rankingActiveText]}>300 C</Text>
                                </View>
                            </View>
                            <View style={styles.rankingRow}>
                                <Text style={[styles.rankingLabel, activeTier === 'TOP 40%' && styles.rankingActiveText]}>{t('game_top40')}</Text>
                                <View style={styles.rewardGroup}>
                                    <Text style={[styles.rankingTarget, activeTier === 'TOP 40%' && styles.rankingActiveText]}>
                                        {totalPlayers >= 10 && targetScores.top40 > 0 ? `${targetScores.top40} P` : '- P'}
                                    </Text>
                                    <Text style={[styles.rankingValue, activeTier === 'TOP 40%' && styles.rankingActiveText]}>220 C</Text>
                                </View>
                            </View>
                            <View style={styles.rankingRow}>
                                <Text style={[styles.rankingLabel, activeTier === 'TOP 60%' && styles.rankingActiveText]}>{t('game_top60')}</Text>
                                <View style={styles.rewardGroup}>
                                    <Text style={[styles.rankingTarget, activeTier === 'TOP 60%' && styles.rankingActiveText]}>
                                        {totalPlayers >= 10 && targetScores.top60 > 0 ? `${targetScores.top60} P` : '- P'}
                                    </Text>
                                    <Text style={[styles.rankingValue, activeTier === 'TOP 60%' && styles.rankingActiveText]}>160 C</Text>
                                </View>
                            </View>
                            <View style={styles.rankingRow}>
                                <Text style={[styles.rankingLabel, activeTier === 'TOP 80%' && styles.rankingActiveText]}>{t('game_top80')}</Text>
                                <View style={styles.rewardGroup}>
                                    <Text style={[styles.rankingTarget, activeTier === 'TOP 80%' && styles.rankingActiveText]}>
                                        {totalPlayers >= 10 && targetScores.top80 > 0 ? `${targetScores.top80} P` : '- P'}
                                    </Text>
                                    <Text style={[styles.rankingValue, activeTier === 'TOP 80%' && styles.rankingActiveText]}>120 C</Text>
                                </View>
                            </View>
                            <View style={[styles.rankingRow, styles.rankingRowLast]}>
                                <Text style={[styles.rankingLabel, activeTier === 'TOP 100%' && styles.rankingActiveText]}>{t('game_top100')}</Text>
                                <View style={styles.rewardGroup}>
                                    <Text style={[styles.rankingTarget, activeTier === 'TOP 100%' && styles.rankingActiveText]}>
                                        {totalPlayers >= 10 ? '1 P' : '- P'}
                                    </Text>
                                    <Text style={[styles.rankingValue, activeTier === 'TOP 100%' && styles.rankingActiveText]}>100 C</Text>
                                </View>
                            </View>
                        </>
                    )}

                    {/* Fullscreen expanded leaderboard modal */}
                    <Modal visible={isExpanded} animationType="slide" transparent={false}>
                        <View style={{ flex: 1, backgroundColor: theme.bg, paddingTop: 60, paddingHorizontal: 24 }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.text, letterSpacing: 2 }}>{t('game_leaderboard')}</Text>
                                <TouchableOpacity onPress={() => { setIsExpanded(false); setSearchQuery(''); }} style={{ padding: 8 }}>
                                    <Feather name="x" size={20} color={theme.text} />
                                </TouchableOpacity>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surfaceAlt, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 16 }}>
                                <Feather name="search" size={14} color={theme.iconMuted} />
                                <TextInput
                                    style={{ flex: 1, marginLeft: 8, fontSize: 13, color: theme.text, padding: 0 }}
                                    placeholder={t('game_search_placeholder')}
                                    placeholderTextColor="#C0C0C0"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                />
                                {searchQuery.length > 0 && (
                                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                                        <Feather name="x" size={14} color={theme.iconMuted} />
                                    </TouchableOpacity>
                                )}
                            </View>

                            {/* Tabs */}
                            <View style={{ flexDirection: 'row', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                                <TouchableOpacity
                                    style={{ flex: 1, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: leaderboardTab === 'TODAY' ? '#D4AF37' : 'transparent', alignItems: 'center' }}
                                    onPress={() => setLeaderboardTab('TODAY')}
                                >
                                    <Text style={{ fontSize: 12, fontWeight: '700', color: leaderboardTab === 'TODAY' ? '#D4AF37' : theme.textMuted, letterSpacing: 1 }}>{t('game_today')}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={{ flex: 1, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: leaderboardTab === 'ALL TIME' ? '#D4AF37' : 'transparent', alignItems: 'center' }}
                                    onPress={() => setLeaderboardTab('ALL TIME')}
                                >
                                    <Text style={{ fontSize: 12, fontWeight: '700', color: leaderboardTab === 'ALL TIME' ? '#D4AF37' : theme.textMuted, letterSpacing: 1 }}>{t('game_all_time')}</Text>
                                </TouchableOpacity>
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false}>
                                {leaderboardTab === 'TODAY' ? (
                                    <>
                                        {searchQuery.trim().length > 0 ? (
                                            <>
                                                {isSearchingServer ? (
                                                    <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                                                        <Text style={{ color: '#A0A0A0', fontSize: 13 }}>{t('game_searching')}</Text>
                                                    </View>
                                                ) : serverSearchResults.length === 0 ? (
                                                    <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                                                        <Text style={{ color: '#A0A0A0', fontSize: 13 }}>{t('game_no_players')}</Text>
                                                    </View>
                                                ) : (
                                                    serverSearchResults.sort((a,b) => (b.current_presses || 0) - (a.current_presses || 0)).map((player, i) => {
                                                        const isMe = player.username === myUsername;
                                                        return (
                                                            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                                                                <Text numberOfLines={1} style={{ fontSize: 13, color: isMe ? '#D4AF37' : theme.text, fontWeight: isMe ? '800' : '400', flex: 1 }}>
                                                                    {player.todayRank ? `${player.todayRank}.` : '-.'} {player.username || '???'}
                                                                </Text>
                                                                <Text style={{ fontSize: 13, color: isMe ? '#D4AF37' : theme.textMuted, fontWeight: isMe ? '800' : '600' }}>
                                                                    {player.current_presses > 0 ? `${player.current_presses} P` : '-'}
                                                                </Text>
                                                            </View>
                                                        );
                                                    })
                                                )}
                                            </>
                                        ) : (
                                            <>
                                                {Array.from({ length: 50 }, (_, i) => {
                                                    const player = leaderboard[i];
                                                    if (!player) return null;
                                                    const isMe = player.username === myUsername;
                                                    return (
                                                        <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                                                            <Text numberOfLines={1} style={{ fontSize: 13, color: isMe ? '#D4AF37' : theme.text, fontWeight: isMe ? '800' : '400', flex: 1 }}>
                                                                {i + 1}. {player.username || '???'}
                                                            </Text>
                                                            <Text style={{ fontSize: 13, color: isMe ? '#D4AF37' : theme.textMuted, fontWeight: isMe ? '800' : '600' }}>
                                                                {player.current_presses} P
                                                            </Text>
                                                        </View>
                                                    );
                                                })}
                                                {userRank !== null && !leaderboard.slice(0, 50).some(p => p?.username === myUsername) && (
                                                    <>
                                                        <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                                                            <Text style={{ color: '#C0C0C0', fontSize: 12, letterSpacing: 4 }}>···</Text>
                                                        </View>
                                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#D4AF37' }}>
                                                            <Text numberOfLines={1} style={{ fontSize: 13, color: '#D4AF37', fontWeight: '800', flex: 1 }}>
                                                                {userRank}. {myUsername || '???'}
                                                            </Text>
                                                            <Text style={{ fontSize: 13, color: '#D4AF37', fontWeight: '800' }}>
                                                                {gameState.count} P
                                                            </Text>
                                                        </View>
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        {searchQuery.trim().length > 0 ? (
                                            <>
                                                {isSearchingServer ? (
                                                    <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                                                        <Text style={{ color: '#A0A0A0', fontSize: 13 }}>{t('game_searching')}</Text>
                                                    </View>
                                                ) : serverSearchResults.length === 0 ? (
                                                    <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                                                        <Text style={{ color: '#A0A0A0', fontSize: 13 }}>{t('game_no_players')}</Text>
                                                    </View>
                                                ) : (
                                                    serverSearchResults.sort((a,b) => (b.personal_best || 0) - (a.personal_best || 0)).map((player, i) => {
                                                        const isMe = player.username === myUsername;
                                                        return (
                                                            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }}>
                                                                <View style={{ flex: 1 }}>
                                                                    <Text numberOfLines={1} style={{ fontSize: 13, color: isMe ? '#D4AF37' : '#000', fontWeight: isMe ? '800' : '400' }}>
                                                                        {player.allTimeRank ? `${player.allTimeRank}.` : '-.'} {player.username || '???'}
                                                                    </Text>
                                                                    {player.personal_best_date && (
                                                                        <Text style={{ fontSize: 10, color: '#A0A0A0', marginTop: 2, marginLeft: 16 }}>
                                                                            {new Date(player.personal_best_date).toLocaleDateString()}
                                                                        </Text>
                                                                    )}
                                                                </View>
                                                                <Text style={{ fontSize: 13, color: isMe ? '#D4AF37' : '#888', fontWeight: isMe ? '800' : '600' }}>
                                                                    {player.personal_best > 0 ? `${player.personal_best} P` : '-'}
                                                                </Text>
                                                            </View>
                                                        );
                                                    })
                                                )}
                                            </>
                                        ) : (
                                            <>
                                                {Array.from({ length: 50 }, (_, i) => {
                                                    const player = allTimeLeaderboard[i];
                                                    if (!player) return null;
                                                    const isMe = player.username === myUsername;
                                                    return (
                                                        <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                                                            <View style={{ flex: 1 }}>
                                                                <Text numberOfLines={1} style={{ fontSize: 13, color: isMe ? '#D4AF37' : theme.text, fontWeight: isMe ? '800' : '400' }}>
                                                                    {i + 1}. {player.username || '???'}
                                                                </Text>
                                                                {player.personal_best_date && (
                                                                    <Text style={{ fontSize: 10, color: theme.textSecondary, marginTop: 2, marginLeft: 16 }}>
                                                                        {new Date(player.personal_best_date).toLocaleDateString()}
                                                                    </Text>
                                                                )}
                                                            </View>
                                                            <Text style={{ fontSize: 13, color: isMe ? '#D4AF37' : theme.textMuted, fontWeight: isMe ? '800' : '600' }}>
                                                                {player.personal_best} P
                                                            </Text>
                                                        </View>
                                                    );
                                                })}
                                                {/* My all-time best at bottom if not in top 50 */}
                                                {userAllTimeRank !== null && !allTimeLeaderboard.slice(0, 50).some(p => p?.username === myUsername) && (
                                                    <>
                                                        <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                                                            <Text style={{ color: '#C0C0C0', fontSize: 12, letterSpacing: 4 }}>···</Text>
                                                        </View>
                                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#D4AF37' }}>
                                                            <Text numberOfLines={1} style={{ fontSize: 13, color: '#D4AF37', fontWeight: '800', flex: 1 }}>
                                                                {userAllTimeRank}. {myUsername || '???'}
                                                            </Text>
                                                            <Text style={{ fontSize: 13, color: '#D4AF37', fontWeight: '800' }}>
                                                                {personalBest} P
                                                            </Text>
                                                        </View>
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </>
                                )}
                                <View style={{ height: 40 }} />
                            </ScrollView>
                        </View>
                    </Modal>
                </View>

                {/* Main button — always visible */}
                <View style={styles.actionSection}>
                    {/* Physical button layers + particles container */}
                    <View style={styles.buttonWrapper}>
                        {/* Double Press Critical Hit Text Overlay */}
                        {isCriticalHit && !gameState.exploded && (
                            <Animated.Text
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '25%',
                                    left: 0,
                                    right: 0,
                                    textAlign: 'center',
                                    fontSize: 36,
                                    fontWeight: '900',
                                    color: '#BD10E0',
                                    textShadowColor: 'rgba(189, 16, 224, 0.7)',
                                    textShadowOffset: { width: 0, height: 0 },
                                    textShadowRadius: 15,
                                    opacity: critAnim.interpolate({
                                        inputRange: [0, 0.2, 1, 2],
                                        outputRange: [0, 1, 1, 0]
                                    }),
                                    transform: [
                                        {
                                            translateY: critAnim.interpolate({
                                                inputRange: [0, 2],
                                                outputRange: [0, -70]
                                            })
                                        },
                                        {
                                            scale: critAnim.interpolate({
                                                inputRange: [0, 0.15, 0.3, 2],
                                                outputRange: [0.3, 1.4, 1.0, 0.9]
                                            })
                                        }
                                    ],
                                    zIndex: 100,
                                }}
                            >
                                CRIT! +2
                            </Animated.Text>
                        )}

                        {/* Shield Break Text Overlay */}
                        {showShieldText && !gameState.exploded && (
                            <Animated.Text
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '20%',
                                    left: 0,
                                    right: 0,
                                    textAlign: 'center',
                                    fontSize: 30,
                                    fontWeight: '900',
                                    color: '#00E5FF',
                                    textShadowColor: 'rgba(0, 229, 255, 0.7)',
                                    textShadowOffset: { width: 0, height: 0 },
                                    textShadowRadius: 15,
                                    opacity: shieldTextAnim.interpolate({
                                        inputRange: [0, 0.2, 1, 2],
                                        outputRange: [0, 1, 1, 0]
                                    }),
                                    transform: [
                                        { translateY: shieldTextAnim.interpolate({ inputRange: [0, 2], outputRange: [0, -50] }) },
                                        { scale: shieldTextAnim.interpolate({ inputRange: [0, 0.15, 0.3, 2], outputRange: [0.3, 1.3, 1.0, 0.9] }) }
                                    ],
                                    zIndex: 100,
                                }}
                            >
                                SHIELD!
                            </Animated.Text>
                        )}

                        {/* Ice Break Text Overlay */}
                        {showIceText && !gameState.exploded && (
                            <Animated.Text
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '20%',
                                    left: 0,
                                    right: 0,
                                    textAlign: 'center',
                                    fontSize: 30,
                                    fontWeight: '900',
                                    color: '#00E5FF',
                                    textShadowColor: 'rgba(0, 229, 255, 0.7)',
                                    textShadowOffset: { width: 0, height: 0 },
                                    textShadowRadius: 15,
                                    opacity: iceTextAnim.interpolate({
                                        inputRange: [0, 0.2, 1, 2],
                                        outputRange: [0, 1, 1, 0]
                                    }),
                                    transform: [
                                        { translateY: iceTextAnim.interpolate({ inputRange: [0, 2], outputRange: [0, -50] }) },
                                        { scale: iceTextAnim.interpolate({ inputRange: [0, 0.15, 0.3, 2], outputRange: [0.3, 1.3, 1.0, 0.9] }) }
                                    ],
                                    zIndex: 100,
                                }}
                            >
                                THAW!
                            </Animated.Text>
                        )}

                        {/* Life (Revive) Text Overlay */}
                        {showLifeText && (
                            <Animated.Text
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '22%',
                                    left: 0,
                                    right: 0,
                                    textAlign: 'center',
                                    fontSize: 34,
                                    fontWeight: '900',
                                    color: '#D4AF37',
                                    textShadowColor: 'rgba(212, 175, 55, 0.7)',
                                    textShadowOffset: { width: 0, height: 0 },
                                    textShadowRadius: 15,
                                    opacity: lifeTextAnim.interpolate({
                                        inputRange: [0, 0.2, 1, 2],
                                        outputRange: [0, 1, 1, 0]
                                    }),
                                    transform: [
                                        { translateY: lifeTextAnim.interpolate({ inputRange: [0, 2], outputRange: [10, -60] }) },
                                        { scale: lifeTextAnim.interpolate({ inputRange: [0, 0.15, 0.3, 2], outputRange: [0.4, 1.5, 1.1, 0.9] }) }
                                    ],
                                    zIndex: 100,
                                }}
                            >
                                REVIVE!
                            </Animated.Text>
                        )}

                        {/* Safety Retained Text Overlay */}
                        {isSafetyRetained && !gameState.exploded && (
                            <Animated.Text
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '15%',
                                    left: 0,
                                    right: 0,
                                    textAlign: 'center',
                                    fontSize: 24,
                                    fontWeight: '900',
                                    color: '#50E3C2',
                                    textShadowColor: 'rgba(80, 227, 194, 0.5)',
                                    textShadowOffset: { width: 0, height: 0 },
                                    textShadowRadius: 8,
                                    opacity: retAnim.interpolate({
                                        inputRange: [0, 0.2, 1, 2],
                                        outputRange: [0, 1, 1, 0]
                                    }),
                                    transform: [
                                        {
                                            translateY: retAnim.interpolate({
                                                inputRange: [0, 2],
                                                outputRange: [0, -40]
                                            })
                                        },
                                        {
                                            scale: retAnim.interpolate({
                                                inputRange: [0, 0.2, 2],
                                                outputRange: [0.5, 1.1, 1]
                                            })
                                        }
                                    ],
                                    zIndex: 100, // Above button content
                                }}
                            >
                                SAVED!
                            </Animated.Text>
                        )}

                        {/* Explosion Shockwave ring */}
                        {gameState.exploded && (
                            <Animated.View
                                pointerEvents="none"
                                style={[
                                    styles.shockwave,
                                    {
                                        opacity: shockwaveAnim.interpolate({
                                            inputRange: [0, 0.4, 0.7, 1],
                                            outputRange: [0.9, 0.7, 0.3, 0],
                                        }),
                                        transform: [{
                                            scale: shockwaveAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0.8, 6],
                                            }),
                                        }],
                                    },
                                ]}
                            />
                        )}

                        {/* Critical Hit Purple Shockwave Ring */}
                        {isCriticalHit && !gameState.exploded && (
                            <Animated.View
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '50%', left: '50%',
                                    width: 150, height: 150,
                                    marginLeft: -75, marginTop: -75,
                                    borderRadius: 75,
                                    borderWidth: 3,
                                    borderColor: '#BD10E0',
                                    backgroundColor: 'transparent',
                                    opacity: critShockwaveAnim.interpolate({
                                        inputRange: [0, 0.3, 0.6, 1],
                                        outputRange: [0.9, 0.6, 0.2, 0],
                                    }),
                                    transform: [{
                                        scale: critShockwaveAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0.6, 3.5],
                                        }),
                                    }],
                                    zIndex: 99,
                                }}
                            />
                        )}

                        {/* Life Phoenix Golden Shockwave Ring */}
                        {showLifeText && (
                            <Animated.View
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '50%', left: '50%',
                                    width: 150, height: 150,
                                    marginLeft: -75, marginTop: -75,
                                    borderRadius: 75,
                                    borderWidth: 4,
                                    borderColor: '#D4AF37',
                                    backgroundColor: 'rgba(212, 175, 55, 0.15)',
                                    opacity: lifeShockwaveAnim.interpolate({
                                        inputRange: [0, 0.3, 0.6, 1],
                                        outputRange: [0.9, 0.7, 0.3, 0],
                                    }),
                                    transform: [{
                                        scale: lifeShockwaveAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0.5, 5],
                                        }),
                                    }],
                                    zIndex: 99,
                                }}
                            />
                        )}

                        {/* Emerald Glow Ring (Safety Retention) */}
                        {isSafetyRetained && !gameState.exploded && (
                            <Animated.View
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '50%', left: '50%',
                                    width: 150, height: 150,
                                    marginLeft: -75, marginTop: -75,
                                    borderRadius: 75,
                                    borderWidth: 3,
                                    borderColor: '#50E3C2',
                                    backgroundColor: 'rgba(80, 227, 194, 0.1)',
                                    opacity: retGlowAnim.interpolate({
                                        inputRange: [0, 0.3, 0.6, 1],
                                        outputRange: [0.8, 0.6, 0.2, 0],
                                    }),
                                    transform: [{
                                        scale: retGlowAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [1.0, 2.5],
                                        }),
                                    }],
                                    zIndex: 99,
                                }}
                            />
                        )}
                        <View style={styles.gameInteractionRow}>
                            {/* Left Upgrades */}
                            <View style={styles.upgradeColumnLeft}>
                                <View style={styles.upgradeItem}>
                                    <Feather name="star" size={24} color={inventory.upgrade_luck_start > 0 ? '#F5A623' : '#E0E0E0'} />
                                    <Text style={styles.upgradeText}>{inventory.upgrade_luck_start * 6}%</Text>
                                </View>
                                <View style={styles.upgradeItem}>
                                    <Feather name="crosshair" size={24} color={inventory.upgrade_double_press > 0 ? '#BD10E0' : '#E0E0E0'} />
                                    <Text style={styles.upgradeText}>{inventory.upgrade_double_press * 6}%</Text>
                                </View>
                                <View style={styles.upgradeItem}>
                                    <Feather name="battery-charging" size={24} color={inventory.upgrade_safety_retention > 0 ? '#50E3C2' : '#E0E0E0'} />
                                    <Text style={styles.upgradeText}>{inventory.upgrade_safety_retention * 6}%</Text>
                                </View>
                            </View>

                            <View style={styles.buttonShadow}>
                                <View style={styles.buttonBase}>
                                    <View style={styles.buttonRing}>

                                        <Animated.View
                                            style={[
                                                styles.buttonCap,
                                                gameState.exploded && styles.buttonCapBroken,
                                                // Apply blue icy look if frozen
                                                freezeActiveClicks > 0 && !gameState.exploded && {
                                                    backgroundColor: '#00E5FF',
                                                    shadowColor: '#00E5FF',
                                                },
                                                !gameState.exploded && {
                                                    transform: [{ translateY: capTranslateY }],
                                                },
                                            ]}
                                        >
                                            <TouchableOpacity
                                                activeOpacity={1}
                                                onPressIn={gameState.exploded ? undefined : handlePressIn}
                                                onPressOut={gameState.exploded ? undefined : handlePressOut}
                                                onPress={gameState.exploded ? undefined : handlePress}
                                                style={styles.buttonTouchArea}
                                                disabled={gameState.exploded}
                                            >
                                                {/* Highlight — only when not broken */}
                                                {!gameState.exploded && <View style={[styles.buttonHighlight, freezeActiveClicks > 0 && { backgroundColor: 'rgba(255, 255, 255, 0.6)' }]} />}

                                                <Text style={[
                                                    styles.buttonText,
                                                    gameState.exploded && styles.buttonTextBroken,
                                                    // Ensure text stays white even though the button is blue
                                                    freezeActiveClicks > 0 && !gameState.exploded && { color: '#FFFFFF' }
                                                ]}>
                                                    {gameState.exploded ? 'BOOM' : (freezeActiveClicks > 0 ? 'FROZEN' : 'PRESS')}
                                                </Text>
                                            </TouchableOpacity>
                                            {/* Purple flash overlay on button during Critical Hit */}
                                            {isCriticalHit && !gameState.exploded && (
                                                <Animated.View
                                                    pointerEvents="none"
                                                    style={[
                                                        StyleSheet.absoluteFillObject,
                                                        {
                                                            backgroundColor: 'rgba(189, 16, 224, 0.35)',
                                                            borderRadius: 999,
                                                            opacity: critFlashAnim,
                                                        }
                                                    ]}
                                                />
                                            )}
                                        </Animated.View>

                                        {/* Ice Break Flash Ring */}
                                        {isIceBreaking && !gameState.exploded && (
                                            <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
                                                <Animated.View style={[
                                                    StyleSheet.absoluteFillObject,
                                                    {
                                                        borderRadius: 999,
                                                        borderWidth: 15,
                                                        borderColor: '#E0FFFF',
                                                        backgroundColor: 'rgba(0, 229, 255, 0.5)',
                                                        opacity: iceBreakAnim.interpolate({
                                                            inputRange: [0, 0.5, 2],
                                                            outputRange: [0, 1, 0]
                                                        }),
                                                        transform: [{
                                                            scale: iceBreakAnim.interpolate({
                                                                inputRange: [0, 2],
                                                                outputRange: [1.0, 1.9]
                                                            })
                                                        }]
                                                    }
                                                ]} />
                                            </View>
                                        )}

                                        {/* Original Shield Effect: Geometric Energy Field & Shards */}
                                        {(inventory.item_shields > 0 || isShieldBreaking) && !gameState.exploded && (
                                            <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>

                                                {/* The intact energy field (fades out when breaking UNLESS they have backup shields) */}
                                                <Animated.View style={[
                                                    StyleSheet.absoluteFillObject,
                                                    {
                                                        borderRadius: 999,
                                                        borderWidth: 4,
                                                        borderColor: '#00E5FF',
                                                        backgroundColor: 'rgba(0, 229, 255, 0.15)',
                                                        opacity: isShieldBreaking ? shieldBreakAnim.interpolate({
                                                            inputRange: [0, 1, 2],
                                                            outputRange: [0.6, inventory.item_shields > 0 ? 0.6 : 0, inventory.item_shields > 0 ? 0.6 : 0]
                                                        }) : 0.6,
                                                        transform: [
                                                            { scale: 1.65 } // Even larger to cover everything
                                                        ],
                                                        shadowColor: '#00E5FF',
                                                        shadowOffset: { width: 0, height: 0 },
                                                        shadowOpacity: 1,
                                                        shadowRadius: 15,
                                                        elevation: 10,
                                                    }
                                                ]} />

                                                {/* High-speed white flash ring */}
                                                {isShieldBreaking && (
                                                    <Animated.View style={[
                                                        StyleSheet.absoluteFillObject,
                                                        {
                                                            borderRadius: 999,
                                                            borderWidth: 10,
                                                            borderColor: '#FFFFFF',
                                                            backgroundColor: 'rgba(255, 255, 255, 0.6)',
                                                            opacity: shieldBreakAnim.interpolate({
                                                                inputRange: [0, 0.5, 2],
                                                                outputRange: [0, 1, 0]
                                                            }),
                                                            transform: [{
                                                                scale: shieldBreakAnim.interpolate({
                                                                    inputRange: [0, 2],
                                                                    outputRange: [1.65, 2.15] // Expands further
                                                                })
                                                            }]
                                                        }
                                                    ]} />
                                                )}

                                            </View>
                                        )}

                                    </View>
                                </View>
                            </View>

                            {/* Right Powerups */}
                            <View style={styles.upgradeColumnRight}>
                                <View style={styles.upgradeItem}>
                                    <Animated.View style={{
                                        transform: [{
                                            scale: lifeAnim.interpolate({
                                                inputRange: [0, 0.5, 1],
                                                outputRange: [1, 1.5, 1],
                                            })
                                        }]
                                    }}>
                                        <Feather
                                            name="heart"
                                            size={24}
                                            color={inventory.item_lives > 0 ? '#D4AF37' : '#E0E0E0'}
                                            style={/* We can't animate Feather color directly with Animated.Text easily in this setup, so we use a tint color or wrap it. Actually, Animated.Text allows color interpolation if casted properly. Let's just use a wrapper shadow/glow */ {}}
                                        />
                                        <Animated.View
                                            style={[
                                                StyleSheet.absoluteFillObject,
                                                {
                                                    backgroundColor: 'red',
                                                    opacity: lifeAnim.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: [0, 0.5],
                                                    }),
                                                    borderRadius: 12, // match icon roughly
                                                    transform: [{ scale: 1.5 }]
                                                }
                                            ]}
                                        />
                                    </Animated.View>
                                    <Text style={styles.upgradeText}>{inventory.item_lives}</Text>
                                </View>
                                <View style={styles.upgradeItem}>
                                    <Animated.View style={{
                                        transform: [{
                                            scale: shieldAnim.interpolate({
                                                inputRange: [0, 0.5, 1],
                                                outputRange: [1, 1.5, 1],
                                            })
                                        }]
                                    }}>
                                        <Feather
                                            name="shield"
                                            size={24}
                                            color={inventory.item_shields > 0 ? '#4A90E2' : '#E0E0E0'}
                                            style={{}}
                                        />
                                        <Animated.View
                                            style={[
                                                StyleSheet.absoluteFillObject,
                                                {
                                                    backgroundColor: '#4A90E2',
                                                    opacity: shieldAnim.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: [0, 0.5],
                                                    }),
                                                    borderRadius: 12,
                                                    transform: [{ scale: 1.5 }]
                                                }
                                            ]}
                                        />
                                    </Animated.View>
                                    <Text style={styles.upgradeText}>{inventory.item_shields}</Text>
                                </View>
                                <TouchableOpacity
                                    activeOpacity={0.7}
                                    style={styles.upgradeItem}
                                    onPress={handleUseFreeze}
                                    disabled={inventory.item_freezes <= 0 || freezeActiveClicks > 0 || gameState.exploded}
                                >
                                    <View>
                                        <Feather name="cloud-snow" size={24} color={freezeActiveClicks > 0 ? '#00E5FF' : (inventory.item_freezes > 0 ? '#9B9B9B' : '#E0E0E0')} />
                                    </View>
                                    <Text style={[styles.upgradeText, freezeActiveClicks > 0 && { color: '#00E5FF' }]}>{inventory.item_freezes}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Sparkle particles */}
                        {sparkleAnims.map((anim, i) => {
                            const angle = sparkleAngles[i] * (Math.PI / 180);

                            // Start further out (startDistance) so they spawn right at the edge of the button
                            const startDistance = 75;
                            const endDistance = 140 + Math.random() * 30; // Push them further out too

                            const startX = Math.cos(angle) * startDistance;
                            const startY = Math.sin(angle) * startDistance;
                            const endX = Math.cos(angle) * endDistance;
                            const endY = Math.sin(angle) * endDistance;

                            return (
                                <Animated.Text
                                    key={i}
                                    style={[
                                        styles.sparkle,
                                        useStarSparkles && { color: '#F5A623', textShadowColor: 'rgba(245, 166, 35, 0.8)' },
                                        {
                                            opacity: anim.interpolate({
                                                inputRange: [0, 0.2, 0.7, 1],
                                                outputRange: [0, 1, 0.8, 0],
                                            }),
                                            transform: [
                                                {
                                                    translateX: anim.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: [startX, endX],
                                                    }),
                                                },
                                                {
                                                    translateY: anim.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: [startY, endY],
                                                    }),
                                                },
                                                {
                                                    scale: anim.interpolate({
                                                        inputRange: [0, 0.3, 1],
                                                        outputRange: [0, 1.8, 0.5], // Bigger pop
                                                    }),
                                                },
                                                {
                                                    rotate: anim.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: ['0deg', `${120 + i * 45}deg`],
                                                    }),
                                                },
                                            ],
                                        },
                                    ]}
                                >
                                    {useStarSparkles ? STAR_SYMBOLS[i] : SPARKLE_SYMBOLS[i]}
                                </Animated.Text>
                            );
                        })}

                        {/* Shattering Ice Shards */}
                        {isIceBreaking && iceShardAnims.map((anim, i) => {
                            const angle = iceShardAngles[i] * (Math.PI / 180);
                            const startDistance = 75;
                            const endDistance = 200 + Math.random() * 80;

                            const startX = Math.cos(angle) * startDistance;
                            const startY = Math.sin(angle) * startDistance;
                            const endX = Math.cos(angle) * endDistance;
                            const endY = Math.sin(angle) * endDistance;

                            return (
                                <Animated.View
                                    key={`ice-shard-${i}`}
                                    pointerEvents="none"
                                    style={{
                                        position: 'absolute',
                                        top: '50%',
                                        left: '50%',
                                        width: 0,
                                        height: 0,
                                        backgroundColor: 'transparent',
                                        borderStyle: 'solid',
                                        borderLeftWidth: 10 + Math.random() * 15,
                                        borderRightWidth: 10 + Math.random() * 15,
                                        borderBottomWidth: 30 + Math.random() * 20,
                                        borderLeftColor: 'transparent',
                                        borderRightColor: 'transparent',
                                        borderBottomColor: i % 2 === 0 ? '#E0FFFF' : '#00E5FF',
                                        opacity: anim.interpolate({
                                            inputRange: [0, 0.8, 1],
                                            outputRange: [1, 1, 0]
                                        }),
                                        transform: [
                                            { translateX: -15 },
                                            { translateY: -15 },
                                            {
                                                translateX: anim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: [startX, endX],
                                                }),
                                            },
                                            {
                                                translateY: anim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: [startY, endY],
                                                }),
                                            },
                                            {
                                                rotate: anim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: ['0deg', `${(Math.random() > 0.5 ? 1 : -1) * (400 + Math.random() * 360)}deg`]
                                                })
                                            }
                                        ],
                                        zIndex: 105 + i,
                                    }}
                                />
                            );
                        })}

                        {/* Shattering Glass Shards (Mimicking sparkles physics) */}
                        {isShieldBreaking && shardAnims.map((anim, i) => {
                            const angle = shardAngles[i] * (Math.PI / 180);

                            // Start further out to appear right at the button's edge
                            const startDistance = 75;
                            const endDistance = 250 + Math.random() * 100;

                            const startX = Math.cos(angle) * startDistance;
                            const startY = Math.sin(angle) * startDistance;
                            const endX = Math.cos(angle) * endDistance;
                            const endY = Math.sin(angle) * endDistance;

                            return (
                                <Animated.View
                                    key={`shard-${i}`}
                                    pointerEvents="none"
                                    style={{
                                        position: 'absolute',
                                        // Center in wrapper
                                        top: '50%',
                                        left: '50%',
                                        width: 0,
                                        height: 0,
                                        backgroundColor: 'transparent',
                                        borderStyle: 'solid',
                                        borderLeftWidth: 15 + Math.random() * 10,
                                        borderRightWidth: 15 + Math.random() * 10,
                                        borderBottomWidth: 40 + Math.random() * 30,
                                        borderLeftColor: 'transparent',
                                        borderRightColor: 'transparent',
                                        borderBottomColor: i % 2 === 0 ? '#00E5FF' : '#FFFFFF',
                                        opacity: anim.interpolate({
                                            inputRange: [0, 0.8, 1],
                                            outputRange: [1, 1, 0]
                                        }),
                                        transform: [
                                            // Centering offset for the triangle shape
                                            { translateX: -15 },
                                            { translateY: -20 },
                                            {
                                                translateX: anim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: [startX, endX],
                                                }),
                                            },
                                            {
                                                translateY: anim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: [startY, endY],
                                                }),
                                            },
                                            {
                                                rotate: anim.interpolate({
                                                    inputRange: [0, 1],
                                                    outputRange: ['0deg', `${(Math.random() > 0.5 ? 1 : -1) * (540 + Math.random() * 360)}deg`]
                                                })
                                            }
                                        ],
                                        zIndex: 100,
                                    }}
                                />
                            );
                        })}

                        {/* Frost Mist Glow (Ice Break) */}
                        {isIceBreaking && (
                            <Animated.View
                                pointerEvents="none"
                                style={{
                                    position: 'absolute',
                                    top: '50%', left: '50%',
                                    width: 180, height: 180,
                                    marginLeft: -90, marginTop: -90,
                                    borderRadius: 90,
                                    backgroundColor: 'rgba(0, 229, 255, 0.25)',
                                    opacity: frostMistAnim.interpolate({
                                        inputRange: [0, 0.3, 0.6, 1],
                                        outputRange: [0.8, 0.5, 0.2, 0],
                                    }),
                                    transform: [{
                                        scale: frostMistAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [1, 4],
                                        }),
                                    }],
                                    zIndex: 95,
                                }}
                            />
                        )}

                        {/* Snowflake Particles (Ice Break) */}
                        {isIceBreaking && frostParticleAnims.map((anim, i) => {
                            const angle = frostParticleAngles[i] * (Math.PI / 180);
                            const startDistance = 80;
                            const endDistance = 180 + Math.random() * 60;
                            const startX = Math.cos(angle) * startDistance;
                            const startY = Math.sin(angle) * startDistance;
                            const endX = Math.cos(angle) * endDistance;
                            const endY = Math.sin(angle) * endDistance;

                            return (
                                <Animated.Text
                                    key={`frost-${i}`}
                                    pointerEvents="none"
                                    style={{
                                        position: 'absolute',
                                        top: '50%', left: '50%',
                                        fontSize: 18 + Math.random() * 10,
                                        color: '#E0FFFF',
                                        textShadowColor: 'rgba(0, 229, 255, 0.8)',
                                        textShadowOffset: { width: 0, height: 0 },
                                        textShadowRadius: 8,
                                        opacity: anim.interpolate({
                                            inputRange: [0, 0.2, 0.7, 1],
                                            outputRange: [0, 1, 0.6, 0],
                                        }),
                                        transform: [
                                            { translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [startX, endX] }) },
                                            { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [startY, endY] }) },
                                            { rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${180 + i * 60}deg`] }) },
                                            { scale: anim.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.3, 1.3, 0.6] }) },
                                        ],
                                        zIndex: 106 + i,
                                    }}
                                >
                                    {SNOWFLAKE_SYMBOLS[i]}
                                </Animated.Text>
                            );
                        })}

                        {/* Lightning Particles (Critical Hit) */}
                        {isCriticalHit && !gameState.exploded && critParticleAnims.map((anim, i) => {
                            const angle = critParticleAngles[i] * (Math.PI / 180);
                            const startDistance = 70;
                            const endDistance = 160 + Math.random() * 50;
                            const startX = Math.cos(angle) * startDistance;
                            const startY = Math.sin(angle) * startDistance;
                            const endX = Math.cos(angle) * endDistance;
                            const endY = Math.sin(angle) * endDistance;

                            return (
                                <Animated.Text
                                    key={`crit-${i}`}
                                    pointerEvents="none"
                                    style={{
                                        position: 'absolute',
                                        top: '50%', left: '50%',
                                        fontSize: 16 + Math.random() * 8,
                                        color: '#BD10E0',
                                        textShadowColor: 'rgba(189, 16, 224, 0.8)',
                                        textShadowOffset: { width: 0, height: 0 },
                                        textShadowRadius: 10,
                                        opacity: anim.interpolate({
                                            inputRange: [0, 0.2, 0.7, 1],
                                            outputRange: [0, 1, 0.7, 0],
                                        }),
                                        transform: [
                                            { translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [startX, endX] }) },
                                            { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [startY, endY] }) },
                                            { scale: anim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.5, 1.5, 0.7] }) },
                                        ],
                                        zIndex: 106 + i,
                                    }}
                                >
                                    {LIGHTNING_SYMBOLS[i]}
                                </Animated.Text>
                            );
                        })}

                        {/* Golden Sparkle Particles (Life Revive) */}
                        {showLifeText && lifeSparkleAnims.map((anim, i) => {
                            const angle = lifeSparkleAngles[i] * (Math.PI / 180);
                            const startDistance = 60;
                            const endDistance = 180 + Math.random() * 70;
                            const startX = Math.cos(angle) * startDistance;
                            const startY = Math.sin(angle) * startDistance;
                            const endX = Math.cos(angle) * endDistance;
                            const endY = Math.sin(angle) * endDistance;

                            return (
                                <Animated.Text
                                    key={`life-sparkle-${i}`}
                                    pointerEvents="none"
                                    style={{
                                        position: 'absolute',
                                        top: '50%', left: '50%',
                                        fontSize: 14 + Math.random() * 12,
                                        color: '#D4AF37',
                                        textShadowColor: 'rgba(212, 175, 55, 0.9)',
                                        textShadowOffset: { width: 0, height: 0 },
                                        textShadowRadius: 12,
                                        opacity: anim.interpolate({
                                            inputRange: [0, 0.2, 0.6, 1],
                                            outputRange: [0, 1, 0.8, 0],
                                        }),
                                        transform: [
                                            { translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [startX, endX] }) },
                                            { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [startY, endY] }) },
                                            { rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${120 + i * 50}deg`] }) },
                                            { scale: anim.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.3, 1.6, 0.5] }) },
                                        ],
                                        zIndex: 106 + i,
                                    }}
                                >
                                    {i % 2 === 0 ? '\u2726' : '\u2605'}
                                </Animated.Text>
                            );
                        })}

                        {/* Emerald Sparkle Particles (Safety Retention) */}
                        {isSafetyRetained && !gameState.exploded && retParticleAnims.map((anim, i) => {
                            const angle = retParticleAngles[i] * (Math.PI / 180);
                            const startDistance = 70;
                            const endDistance = 140 + Math.random() * 50;
                            const startX = Math.cos(angle) * startDistance;
                            const startY = Math.sin(angle) * startDistance;
                            const endX = Math.cos(angle) * endDistance;
                            const endY = Math.sin(angle) * endDistance;

                            return (
                                <Animated.Text
                                    key={`ret-${i}`}
                                    pointerEvents="none"
                                    style={{
                                        position: 'absolute',
                                        top: '50%', left: '50%',
                                        fontSize: 14 + Math.random() * 8,
                                        color: '#50E3C2',
                                        textShadowColor: 'rgba(80, 227, 194, 0.8)',
                                        textShadowOffset: { width: 0, height: 0 },
                                        textShadowRadius: 8,
                                        opacity: anim.interpolate({
                                            inputRange: [0, 0.2, 0.7, 1],
                                            outputRange: [0, 1, 0.6, 0],
                                        }),
                                        transform: [
                                            { translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [startX, endX] }) },
                                            { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [startY, endY] }) },
                                            { scale: anim.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.5, 1.4, 0.5] }) },
                                        ],
                                        zIndex: 106 + i,
                                    }}
                                >
                                    {'\u2726'}
                                </Animated.Text>
                            );
                        })}
                    </View>

                    {/* Safety or Try Again */}
                    {!gameState.exploded ? (
                        <Animated.Text style={[
                            styles.safetyText,
                            gameState.safetyProb > 100 && { fontWeight: '800' },
                            {
                                color: retAnim.interpolate({
                                    inputRange: [0, 1, 2],
                                    outputRange: [
                                        gameState.safetyProb > 100 ? '#F5A623' : '#888888',
                                        '#50E3C2',
                                        gameState.safetyProb > 100 ? '#F5A623' : '#888888'
                                    ]
                                })
                            },
                            freezeActiveClicks > 0 && { color: '#00E5FF' }
                        ]}>
                            SAFETY: {freezeActiveClicks > 0 ? 'FROZEN' : `${gameState.safetyProb}%`}
                        </Animated.Text>
                    ) : (
                        inventory.item_lives > 0 ? (
                            <TouchableOpacity onPress={handleUseLife}>
                                <Text style={styles.tryAgainText}>▶ USE 1 LIFE TO RESTART ({inventory.item_lives} LEFT)</Text>
                            </TouchableOpacity>
                        ) : (
                            adCooldownRemaining > 0 ? (
                                <View style={{ alignItems: 'center' }}>
                                    <Text style={[styles.tryAgainText, { color: '#888888', textDecorationLine: 'none' }]}>
                                        ▶ NEXT AD IN {Math.floor(adCooldownRemaining / 60)}:{(adCooldownRemaining % 60).toString().padStart(2, '0')}
                                    </Text>
                                </View>
                            ) : (
                                <TouchableOpacity onPress={handleWatchAd}>
                                    <Text style={styles.tryAgainText}>▶ WATCH AD TO GET 1 LIFE</Text>
                                </TouchableOpacity>
                            )
                        )
                    )}
                </View>
            </View >

            {/* Step-by-step Tutorial Overlay */}
            <Modal visible={tutorialStep > 0} transparent={true} animationType="fade">
                <TouchableOpacity
                    style={styles.tutorialOverlay}
                    activeOpacity={1}
                    onPress={() => {
                        if (tutorialStep >= 5) {
                            setTutorialStep(0);
                        } else {
                            setTutorialStep(prev => prev + 1);
                        }
                    }}
                >
                    {/* Step indicator dots */}
                    <View style={styles.tutorialDotsRow}>
                        {[1, 2, 3, 4, 5].map(step => (
                            <View
                                key={step}
                                style={[
                                    styles.tutorialDot,
                                    tutorialStep === step && styles.tutorialDotActive,
                                    tutorialStep > step && styles.tutorialDotCompleted,
                                ]}
                            />
                        ))}
                    </View>

                    {/* Step 1: Welcome + Counter */}
                    {tutorialStep === 1 && (
                        <View style={styles.tutorialCard}>
                            <View style={styles.tutorialIconBadge}>
                                <Feather name="hash" size={26} color="#E53935" />
                            </View>
                            <Text style={styles.tutorialStepLabel}>{t('tut_step')} 1 {t('tut_of')} 5</Text>
                            <Text style={styles.tutorialHeading}>{t('tut1_heading')}</Text>
                            <View style={styles.tutorialDivider} />
                            <Text style={styles.tutorialBody}>{t('tut1_body')}</Text>
                            <View style={styles.tutorialHighlightBox}>
                                <Text style={styles.tutorialHighlightNumber}>{gameState.count}</Text>
                                <Text style={styles.tutorialHighlightLabel}>{t('tut1_label')}</Text>
                            </View>
                        </View>
                    )}

                    {/* Step 2: The Button */}
                    {tutorialStep === 2 && (
                        <View style={styles.tutorialCard}>
                            <View style={styles.tutorialIconBadge}>
                                <Feather name="circle" size={26} color="#E53935" />
                            </View>
                            <Text style={styles.tutorialStepLabel}>{t('tut_step')} 2 {t('tut_of')} 5</Text>
                            <Text style={styles.tutorialHeading}>{t('tut2_heading')}</Text>
                            <View style={styles.tutorialDivider} />
                            <Text style={styles.tutorialBody}>{t('tut2_body')}</Text>
                            <View style={styles.tutorialIconRow}>
                                <View style={styles.tutorialMiniButton}>
                                    <Text style={styles.tutorialMiniButtonText}>PRESS</Text>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Step 3: Safety / Risk */}
                    {tutorialStep === 3 && (
                        <View style={styles.tutorialCard}>
                            <View style={styles.tutorialIconBadge}>
                                <Feather name="alert-triangle" size={26} color="#E53935" />
                            </View>
                            <Text style={styles.tutorialStepLabel}>{t('tut_step')} 3 {t('tut_of')} 5</Text>
                            <Text style={styles.tutorialHeading}>{t('tut3_heading')}</Text>
                            <View style={styles.tutorialDivider} />
                            <Text style={styles.tutorialBody}>{t('tut3_body')}</Text>
                            <View style={styles.tutorialSafetyDemo}>
                                <View style={styles.tutorialSafetyBar}>
                                    <View style={[styles.tutorialSafetyFill, { width: '75%' }]} />
                                </View>
                                <Text style={styles.tutorialSafetyText}>SAFETY: 75%</Text>
                            </View>
                            <Text style={styles.tutorialBodySmall}>{t('tut3_small')}</Text>
                        </View>
                    )}

                    {/* Step 4: Daily Rewards */}
                    {tutorialStep === 4 && (
                        <View style={styles.tutorialCard}>
                            <View style={styles.tutorialIconBadge}>
                                <Feather name="award" size={26} color="#E53935" />
                            </View>
                            <Text style={styles.tutorialStepLabel}>{t('tut_step')} 4 {t('tut_of')} 5</Text>
                            <Text style={styles.tutorialHeading}>{t('tut4_heading')}</Text>
                            <View style={styles.tutorialDivider} />
                            <Text style={styles.tutorialBody}>{t('tut4_body')}</Text>
                            <View style={styles.tutorialRewardsTable}>
                                <View style={styles.tutorialRewardRow}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                        <Feather name="chevrons-up" size={13} color="#FFD700" />
                                        <Text style={styles.tutorialRewardTier}>{t('tut4_rank1')}</Text>
                                    </View>
                                    <Text style={styles.tutorialRewardCoins}>500 C</Text>
                                </View>
                                <View style={styles.tutorialRewardRow}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                        <Feather name="chevron-up" size={13} color="#aaa" />
                                        <Text style={styles.tutorialRewardTier}>{t('tut4_top10')}</Text>
                                    </View>
                                    <Text style={styles.tutorialRewardCoins}>400 C</Text>
                                </View>
                                <View style={[styles.tutorialRewardRow, { borderBottomWidth: 0 }]}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                        <Feather name="minus" size={13} color="#666" />
                                        <Text style={styles.tutorialRewardTier}>{t('tut4_top100')}</Text>
                                    </View>
                                    <Text style={styles.tutorialRewardCoins}>100 C</Text>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Step 5: Shop & Items */}
                    {tutorialStep === 5 && (
                        <View style={styles.tutorialCard}>
                            <View style={styles.tutorialIconBadge}>
                                <Feather name="shopping-bag" size={26} color="#E53935" />
                            </View>
                            <Text style={styles.tutorialStepLabel}>{t('tut_step')} 5 {t('tut_of')} 5</Text>
                            <Text style={styles.tutorialHeading}>{t('tut5_heading')}</Text>
                            <View style={styles.tutorialDivider} />
                            <Text style={styles.tutorialBody}>{t('tut5_body')}</Text>
                            <View style={styles.tutorialItemsList}>
                                <View style={styles.tutorialItemRowContainer}>
                                    <Feather name="shield" size={14} color="#E53935" />
                                    <Text style={styles.tutorialItemRow}>{t('tut5_item_shield')}</Text>
                                </View>
                                <View style={styles.tutorialItemRowContainer}>
                                    <Feather name="wind" size={14} color="#5BB8F5" />
                                    <Text style={styles.tutorialItemRow}>{t('tut5_item_freeze')}</Text>
                                </View>
                                <View style={styles.tutorialItemRowContainer}>
                                    <Feather name="heart" size={14} color="#E53935" />
                                    <Text style={styles.tutorialItemRow}>{t('tut5_item_life')}</Text>
                                </View>
                                <View style={styles.tutorialItemRowContainer}>
                                    <Feather name="trending-up" size={14} color="#4CAF50" />
                                    <Text style={styles.tutorialItemRow}>{t('tut5_item_upgrade')}</Text>
                                </View>
                            </View>
                            <TouchableOpacity
                                style={styles.tutorialGotItButton}
                                onPress={() => setTutorialStep(0)}
                            >
                                <Text style={styles.tutorialGotItText}>{t('tut5_cta')}</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Tap prompt (hidden on last step since it has a button) */}
                    {tutorialStep < 5 && (
                        <View style={styles.tutorialBottomPrompt}>
                            <Text style={styles.tutorialPromptText}>{t('tut_tap')}</Text>
                            <View style={styles.tutorialPromptDash} />
                        </View>
                    )}
                </TouchableOpacity>
            </Modal>

            {/* No Presses Warning Modal */}
            <Modal visible={showNoPressesModal} transparent animationType="fade">
                <TouchableOpacity
                    style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' }}
                    activeOpacity={1}
                    onPress={() => setShowNoPressesModal(false)}
                >
                    <TouchableOpacity activeOpacity={1} onPress={() => {}}>
                        <View style={{
                            backgroundColor: theme.surface,
                            borderRadius: 16,
                            padding: 28,
                            marginHorizontal: 32,
                            alignItems: 'center',
                            gap: 14,
                            borderWidth: 1,
                            borderColor: '#F5A623',
                        }}>
                            <Feather name="alert-triangle" size={32} color="#F5A623" />
                            <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700', textAlign: 'center', letterSpacing: 1 }}>
                                {t('alert_no_presses_title')}
                            </Text>
                            <Text style={{ color: theme.textMuted, fontSize: 13, textAlign: 'center', lineHeight: 20 }}>
                                {t('alert_no_presses_msg')}
                            </Text>
                            <View style={{ height: 1, width: '100%', backgroundColor: theme.border }} />
                            <Text style={{ color: '#F5A623', fontSize: 13, fontWeight: '600', letterSpacing: 1 }}>
                                {countdown}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

        </Animated.View >
    );
}

const createStyles = (theme: ReturnType<typeof import('../contexts/ThemeContext').useTheme>['theme']) =>
    StyleSheet.create({
    gameInteractionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        paddingHorizontal: 10,
    },
    upgradeColumnLeft: {
        flex: 1,
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        height: BUTTON_SIZE,
        paddingRight: 12,
    },
    upgradeColumnRight: {
        flex: 1,
        alignItems: 'flex-start',
        justifyContent: 'space-around',
        height: BUTTON_SIZE,
        paddingLeft: 12,
    },
    upgradeItem: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    upgradeText: {
        fontSize: 10,
        fontWeight: '800',
        color: theme.text,
        marginTop: 4,
    },
    container: {
        flex: 1,
        paddingTop: 50,
    },
    contentArea: {
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 20,
    },
    counterSection: {
        alignItems: 'center',
    },
    counterValue: {
        fontSize: 80,
        fontWeight: '300',
        color: theme.text,
        letterSpacing: -2,
    },
    counterLabel: {
        color: theme.textMuted,
        fontSize: 12,
        fontWeight: '600',
        letterSpacing: 4,
        marginTop: 8,
    },
    absoluteHelpButton: {
        position: 'absolute',
        top: 60,
        right: 65,
        zIndex: 50,
        padding: 10,
    },
    absoluteBestContainer: {
        position: 'absolute',
        top: 60,
        left: 25,
        paddingTop: 10,
        zIndex: 50,
        alignItems: 'flex-start',
    },
    absoluteBestLabel: {
        color: theme.textMuted,
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 2,
    },
    absoluteBestValue: {
        color: theme.text,
        fontSize: 16,
        fontWeight: '600',
        marginTop: 2,
    },
    absoluteShareButton: {
        position: 'absolute',
        top: 60,
        right: 25,
        zIndex: 50,
        padding: 10,
    },
    rankingContainer: {
        width: 320,
        marginVertical: 30,
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderColor: theme.border,
        borderRadius: 4,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    rankingTitle: {
        fontSize: 10,
        fontWeight: '700',
        color: theme.textMuted,
        letterSpacing: 2,
        marginBottom: 16,
        textAlign: 'center',
    },
    rankingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
    },
    rankingRowLast: {
        borderBottomWidth: 0,
    },
    rewardGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rankingLabel: {
        fontSize: 11,
        color: theme.text,
        fontWeight: '600',
        letterSpacing: 1,
    },
    rankingTarget: {
        fontSize: 10,
        color: theme.textMuted,
        fontWeight: '500',
        letterSpacing: 1,
        marginRight: 8,
    },
    rankingValue: {
        fontSize: 11,
        color: theme.text,
        fontWeight: '800',
        letterSpacing: 1,
        width: 55,
        textAlign: 'right',
    },
    rankingActiveText: {
        color: '#D4AF37',
        fontWeight: '900',
    },
    userRankRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        marginTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#D4AF37',
    },
    userRankText: {
        fontSize: 11,
        color: '#D4AF37',
        fontWeight: '800',
        letterSpacing: 1,
    },
    userRankCoins: {
        fontSize: 11,
        color: '#D4AF37',
        fontWeight: '900',
        letterSpacing: 1,
    },
    actionSection: {
        alignItems: 'center',
        width: '100%',
        paddingHorizontal: 40,
    },
    buttonWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 35,
    },
    sparkle: {
        position: 'absolute',
        fontSize: 28,
        color: '#D4AF37',
    },
    buttonShadow: {
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
        borderRadius: BUTTON_SIZE / 2,
        backgroundColor: theme.surfaceAlt,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.15,
        shadowRadius: 30,
        elevation: 12,
    },
    buttonBase: {
        width: BUTTON_SIZE * 0.95,
        height: BUTTON_SIZE * 0.95,
        borderRadius: BUTTON_SIZE * 0.475,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2a2a2a',
    },
    buttonRing: {
        width: BUTTON_SIZE * 0.85,
        height: BUTTON_SIZE * 0.85,
        borderRadius: BUTTON_SIZE * 0.425,
        backgroundColor: '#151515',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: BUTTON_SIZE * 0.02,
        borderWidth: 2,
        borderTopColor: '#4a4a4a',
        borderLeftColor: '#3a3a3a',
        borderRightColor: '#3a3a3a',
        borderBottomColor: '#111111',
        overflow: 'hidden',
    },
    buttonCap: {
        width: BUTTON_SIZE * 0.74,
        height: BUTTON_SIZE * 0.74,
        borderRadius: BUTTON_SIZE * 0.37,
        backgroundColor: '#D4AF37',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderTopColor: '#F3E5AB',
        borderLeftColor: '#C5A017',
        borderRightColor: '#C5A017',
        borderBottomColor: '#8A6D00',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
        elevation: 6,
    },
    buttonTouchArea: {
        width: '100%',
        height: '100%',
        borderRadius: BUTTON_SIZE * 0.37,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonHighlight: {
        position: 'absolute',
        top: BUTTON_SIZE * 0.08,
        left: BUTTON_SIZE * 0.14,
        width: BUTTON_SIZE * 0.275,
        height: BUTTON_SIZE * 0.12,
        borderRadius: BUTTON_SIZE * 0.15,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: 8,
        textShadowColor: 'rgba(0, 0, 0, 0.6)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    safetyText: {
        color: theme.text,
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 2,
    },
    tryAgainText: {
        color: theme.text,
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 3,
        textDecorationLine: 'underline',
    },
    buttonCapBroken: {
        backgroundColor: '#9E7B1B',
        borderTopColor: '#B8942A',
        borderLeftColor: '#8A6D00',
        borderRightColor: '#8A6D00',
        borderBottomColor: '#5C4800',
        shadowOpacity: 0.15,
        transform: [{ translateY: 4 }],
    },
    buttonTextBroken: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 13,
    },
    flashOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFFFF',
        zIndex: 999,
    },
    shockwave: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 3,
        borderColor: '#D4AF37',
        backgroundColor: 'transparent',
    },
    ember: {
        position: 'absolute',
        backgroundColor: '#D4AF37',
        shadowColor: '#FF6B00',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 6,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        backgroundColor: theme.surface,
        padding: 30,
        borderRadius: 4,
        alignItems: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 2,
        color: theme.text,
        marginBottom: 24,
    },
    modalRule: {
        flexDirection: 'row',
        marginBottom: 16,
        paddingRight: 10,
        alignItems: 'flex-start',
    },
    modalRuleBold: {
        fontWeight: '700',
        fontSize: 14,
        color: theme.text,
        lineHeight: 20,
    },
    modalRuleText: {
        fontSize: 14,
        fontWeight: '400',
        color: theme.textSubtle,
        lineHeight: 20,
        flex: 1,
    },
    modalCloseButton: {
        marginTop: 24,
        backgroundColor: theme.buttonBg,
        paddingVertical: 14,
        width: '100%',
        alignItems: 'center',
        borderRadius: 4,
    },
    modalCloseText: {
        color: theme.buttonText,
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 2,
    },
    tutorialOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.88)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 28,
    },
    tutorialDotsRow: {
        position: 'absolute',
        top: 70,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    tutorialDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    tutorialDotActive: {
        backgroundColor: '#FFFFFF',
        width: 24,
        borderRadius: 4,
    },
    tutorialDotCompleted: {
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
    },
    tutorialCard: {
        backgroundColor: theme.surface,
        borderRadius: 20,
        paddingHorizontal: 28,
        paddingVertical: 32,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.15,
        shadowRadius: 40,
        elevation: 20,
    },
    tutorialIconBadge: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(229, 57, 53, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(229, 57, 53, 0.25)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    tutorialStepLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: theme.textMuted,
        letterSpacing: 3,
        marginBottom: 8,
    },
    tutorialHeading: {
        fontSize: 20,
        fontWeight: '800',
        color: theme.text,
        letterSpacing: 2,
        textAlign: 'center',
        marginBottom: 12,
    },
    tutorialDivider: {
        width: 40,
        height: 3,
        backgroundColor: theme.text,
        borderRadius: 2,
        marginBottom: 16,
    },
    tutorialBody: {
        fontSize: 14,
        fontWeight: '400',
        color: theme.textSubtle,
        lineHeight: 22,
        textAlign: 'center',
        marginBottom: 20,
    },
    tutorialBodySmall: {
        fontSize: 13,
        fontWeight: '500',
        color: theme.textMuted,
        lineHeight: 21,
        textAlign: 'left',
        width: '100%',
        marginTop: 12,
    },
    tutorialHighlightBox: {
        backgroundColor: theme.surfaceAlt,
        borderRadius: 12,
        paddingVertical: 16,
        paddingHorizontal: 32,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.border,
    },
    tutorialHighlightNumber: {
        fontSize: 42,
        fontWeight: '200',
        color: theme.text,
        letterSpacing: -2,
    },
    tutorialHighlightLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: theme.textMuted,
        letterSpacing: 3,
        marginTop: 4,
    },
    tutorialIconRow: {
        alignItems: 'center',
    },
    tutorialMiniButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.buttonBg,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 6,
    },
    tutorialMiniButtonText: {
        color: theme.buttonText,
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 2,
    },
    tutorialSafetyDemo: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 4,
    },
    tutorialSafetyBar: {
        width: '100%',
        height: 8,
        backgroundColor: theme.border,
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 8,
    },
    tutorialSafetyFill: {
        height: '100%',
        backgroundColor: '#4CAF50',
        borderRadius: 4,
    },
    tutorialSafetyText: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.textMuted,
        letterSpacing: 2,
    },
    tutorialRewardsTable: {
        width: '100%',
        backgroundColor: theme.surfaceAlt,
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: theme.border,
    },
    tutorialRewardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
    },
    tutorialRewardTier: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.textSubtle,
    },
    tutorialRewardCoins: {
        fontSize: 13,
        fontWeight: '800',
        color: theme.text,
        letterSpacing: 1,
    },
    tutorialItemsList: {
        width: '100%',
        backgroundColor: theme.surfaceAlt,
        borderRadius: 10,
        padding: 14,
        borderWidth: 1,
        borderColor: theme.border,
        marginBottom: 20,
    },
    tutorialItemRowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 4,
    },
    tutorialItemRow: {
        fontSize: 13,
        fontWeight: '500',
        color: theme.textSubtle,
        flex: 1,
    },
    tutorialGotItButton: {
        backgroundColor: theme.buttonBg,
        paddingVertical: 14,
        paddingHorizontal: 48,
        borderRadius: 4,
        alignItems: 'center',
    },
    tutorialGotItText: {
        color: theme.buttonText,
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 3,
    },
    tutorialBottomPrompt: {
        position: 'absolute',
        bottom: 80,
        alignItems: 'center',
    },
    tutorialPromptText: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 12,
        fontWeight: '600',
        letterSpacing: 3,
        marginBottom: 8,
    },
    tutorialPromptDash: {
        width: 30,
        height: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 1,
    },
});
