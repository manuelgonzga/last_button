import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabaseClient';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function generateRandomTag(length: number = 6): string {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    }
    return result;
}

export function generateRandomUsername(): string {
    return `Player_${generateRandomTag()}`;
}

/**
 * Ensures the current anonymous user has a username.
 * - If AsyncStorage already has a username, use it.
 * - Otherwise, generate one, save to AsyncStorage and Supabase profile.
 */
export async function ensureUsername(): Promise<string> {
    // Check local storage first
    const stored = await AsyncStorage.getItem('username');
    if (stored) return stored;

    // Generate a new unique username
    let username = generateRandomUsername();
    let attempts = 0;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return username;

    // Try to save, retry if username collision
    while (attempts < 5) {
        const { error } = await supabase
            .from('profiles')
            .update({ username })
            .eq('id', user.id);

        if (!error) {
            await AsyncStorage.setItem('username', username);
            return username;
        }

        if (error.code === '23505') {
            // Duplicate username, generate a new one
            username = generateRandomUsername();
            attempts++;
        } else {
            // Other error, just save locally
            await AsyncStorage.setItem('username', username);
            return username;
        }
    }

    // Fallback: save whatever we have locally
    await AsyncStorage.setItem('username', username);
    return username;
}
