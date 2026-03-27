import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'react-native';

const THEME_STORAGE_KEY = 'app_theme';

export type ThemeColors = {
    bg: string;
    surface: string;
    surfaceAlt: string;
    border: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    textSubtle: string;
    buttonBg: string;
    buttonText: string;
    buttonDisabledBg: string;
    buttonDisabledText: string;
    inputBorder: string;
    placeholder: string;
    tabBg: string;
    tabBorder: string;
    iconMuted: string;
    statusBarStyle: 'dark-content' | 'light-content';
};

export const lightTheme: ThemeColors = {
    bg: '#ffffff',
    surface: '#ffffff',
    surfaceAlt: '#F8F8F8',
    border: '#F0F0F0',
    text: '#000000',
    textSecondary: '#A0A0A0',
    textMuted: '#888888',
    textSubtle: '#555555',
    buttonBg: '#000000',
    buttonText: '#ffffff',
    buttonDisabledBg: '#E5E5E5',
    buttonDisabledText: '#999999',
    inputBorder: '#000000',
    placeholder: '#CCCCCC',
    tabBg: '#ffffff',
    tabBorder: '#f0f0f0',
    iconMuted: '#A0A0A0',
    statusBarStyle: 'dark-content',
};

export const darkTheme: ThemeColors = {
    bg: '#0f0f0f',
    surface: '#1a1a1a',
    surfaceAlt: '#222222',
    border: '#2a2a2a',
    text: '#f0f0f0',
    textSecondary: '#888888',
    textMuted: '#666666',
    textSubtle: '#777777',
    buttonBg: '#f0f0f0',
    buttonText: '#0f0f0f',
    buttonDisabledBg: '#2a2a2a',
    buttonDisabledText: '#555555',
    inputBorder: '#f0f0f0',
    placeholder: '#444444',
    tabBg: '#0f0f0f',
    tabBorder: '#1a1a1a',
    iconMuted: '#666666',
    statusBarStyle: 'light-content',
};

interface ThemeContextType {
    isDark: boolean;
    toggleTheme: () => void;
    theme: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType>({
    isDark: false,
    toggleTheme: () => {},
    theme: lightTheme,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem(THEME_STORAGE_KEY).then((saved) => {
            if (saved === 'dark') setIsDark(true);
        });
    }, []);

    const toggleTheme = () => {
        setIsDark((prev) => {
            const next = !prev;
            AsyncStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
            return next;
        });
    };

    const theme = isDark ? darkTheme : lightTheme;

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme, theme }}>
            <StatusBar
                barStyle={theme.statusBarStyle}
                backgroundColor={theme.bg}
            />
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);
