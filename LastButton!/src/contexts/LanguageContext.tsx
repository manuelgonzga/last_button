import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations, Language, TranslationKeys, tf } from '../utils/i18n';

const LANGUAGE_STORAGE_KEY = 'app_language';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: keyof TranslationKeys) => string;
    tf: (key: keyof TranslationKeys, params: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType>({
    language: 'en',
    setLanguage: () => {},
    t: (key) => key as string,
    tf: (key) => key as string,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguageState] = useState<Language>('en');

    useEffect(() => {
        AsyncStorage.getItem(LANGUAGE_STORAGE_KEY).then((saved) => {
            if (saved && saved in translations) {
                setLanguageState(saved as Language);
            }
        });
    }, []);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    };

    const t = (key: keyof TranslationKeys): string => {
        return translations[language][key] ?? translations['en'][key] ?? (key as string);
    };

    const tFormatted = (key: keyof TranslationKeys, params: Record<string, string | number>): string => {
        return tf(t(key), params);
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t, tf: tFormatted }}>
            {children}
        </LanguageContext.Provider>
    );
}

export const useLanguage = () => useContext(LanguageContext);
