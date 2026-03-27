import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    TouchableOpacity,
    Dimensions,
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface ExplosionOverlayProps {
    score: number;
    onTryAgain: () => void;
}

export default function ExplosionOverlay({ score, onTryAgain }: ExplosionOverlayProps) {
    const flashOpacity = useRef(new Animated.Value(1)).current;
    const shakeX = useRef(new Animated.Value(0)).current;
    const shakeY = useRef(new Animated.Value(0)).current;
    const emojiScale = useRef(new Animated.Value(0)).current;
    const textOpacity = useRef(new Animated.Value(0)).current;
    const buttonOpacity = useRef(new Animated.Value(0)).current;
    const emojiRotation = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Screen shake
        const shakeSequence = (axis: Animated.Value) =>
            Animated.sequence([
                Animated.timing(axis, { toValue: 15, duration: 50, useNativeDriver: true }),
                Animated.timing(axis, { toValue: -15, duration: 50, useNativeDriver: true }),
                Animated.timing(axis, { toValue: 12, duration: 50, useNativeDriver: true }),
                Animated.timing(axis, { toValue: -12, duration: 50, useNativeDriver: true }),
                Animated.timing(axis, { toValue: 8, duration: 50, useNativeDriver: true }),
                Animated.timing(axis, { toValue: -8, duration: 50, useNativeDriver: true }),
                Animated.timing(axis, { toValue: 4, duration: 50, useNativeDriver: true }),
                Animated.timing(axis, { toValue: 0, duration: 50, useNativeDriver: true }),
            ]);

        // White flash → fade out
        Animated.sequence([
            Animated.timing(flashOpacity, {
                toValue: 1,
                duration: 0,
                useNativeDriver: true,
            }),
            Animated.timing(flashOpacity, {
                toValue: 0,
                duration: 600,
                useNativeDriver: true,
            }),
        ]).start();

        // Shake both axes
        Animated.parallel([shakeSequence(shakeX), shakeSequence(shakeY)]).start();

        // Emoji scale in with bounce + rotation
        Animated.parallel([
            Animated.spring(emojiScale, {
                toValue: 1,
                friction: 3,
                tension: 100,
                useNativeDriver: true,
                delay: 300,
            }),
            Animated.timing(emojiRotation, {
                toValue: 1,
                duration: 600,
                delay: 300,
                useNativeDriver: true,
            }),
        ]).start();

        // Text fade in
        Animated.timing(textOpacity, {
            toValue: 1,
            duration: 500,
            delay: 700,
            useNativeDriver: true,
        }).start();

        // Button fade in
        Animated.timing(buttonOpacity, {
            toValue: 1,
            duration: 400,
            delay: 1100,
            useNativeDriver: true,
        }).start();
    }, []);

    const spin = emojiRotation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    transform: [{ translateX: shakeX }, { translateY: shakeY }],
                },
            ]}
        >
            {/* White flash */}
            <Animated.View
                style={[
                    styles.flash,
                    { opacity: flashOpacity },
                ]}
            />

            {/* Content */}
            <View style={styles.content}>
                {/* Explosion emoji */}
                <Animated.Text
                    style={[
                        styles.emoji,
                        {
                            transform: [
                                { scale: emojiScale },
                                { rotate: spin },
                            ],
                        },
                    ]}
                >
                    💥
                </Animated.Text>

                {/* Score text */}
                <Animated.View style={{ opacity: textOpacity }}>
                    <Text style={styles.gameOverText}>BOOM!</Text>
                    <Text style={styles.scoreText}>
                        You survived{' '}
                        <Text style={styles.scoreHighlight}>{score}</Text>
                        {' '}presses
                    </Text>
                </Animated.View>

                {/* Try Again button */}
                <Animated.View style={{ opacity: buttonOpacity }}>
                    <TouchableOpacity
                        style={styles.tryAgainButton}
                        onPress={onTryAgain}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.tryAgainText}>TRY AGAIN</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.92)',
        zIndex: 100,
    },
    flash: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#fff',
        zIndex: 101,
    },
    content: {
        alignItems: 'center',
        zIndex: 102,
    },
    emoji: {
        fontSize: 100,
        marginBottom: 30,
    },
    gameOverText: {
        color: '#ff3333',
        fontSize: 48,
        fontWeight: '900',
        textAlign: 'center',
        letterSpacing: 8,
        marginBottom: 12,
        textShadowColor: 'rgba(255, 50, 50, 0.6)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 20,
    },
    scoreText: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 50,
        fontWeight: '400',
    },
    scoreHighlight: {
        color: '#ffffff',
        fontSize: 28,
        fontWeight: '900',
    },
    tryAgainButton: {
        backgroundColor: '#ffffff',
        paddingHorizontal: 48,
        paddingVertical: 16,
        borderRadius: 30,
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 10,
    },
    tryAgainText: {
        color: '#0d0d0d',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 3,
    },
});
