-- ===================================
-- Last Button — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ===================================

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE DEFAULT '',
    total_coins INTEGER DEFAULT 0,
    personal_best INTEGER DEFAULT 0,
    current_presses INTEGER DEFAULT 0,
    current_safety INTEGER DEFAULT 100,
    last_press_time TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now(),
    personal_best_date TIMESTAMPTZ DEFAULT now()
);

-- ===================================
-- Inventory Max Caps
-- Tracks the maximum capacity a player has unlocked
-- ===================================
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS item_lives INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS max_item_lives INTEGER DEFAULT 2;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS item_shields INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS max_item_shields INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS item_freezes INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS max_item_freezes INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS upgrade_safety_retention INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS upgrade_double_press INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS upgrade_luck_start INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_ad_watch_time TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_exploded BOOLEAN DEFAULT false;

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read profiles (needed for leaderboard)
CREATE POLICY "Authenticated users can read profiles"
    ON public.profiles
    FOR SELECT
    USING (auth.role() = 'authenticated');

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id);

-- Users can insert their own profile (on signup)
CREATE POLICY "Users can insert own profile"
    ON public.profiles
    FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Users can delete their own profile
CREATE POLICY "Users can delete own profile"
    ON public.profiles
    FOR DELETE
    USING (auth.uid() = id);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    generated_username TEXT;
BEGIN
    -- Generate a random Player_XXXXXX username
    generated_username := 'Player_' || upper(substr(md5(random()::text), 1, 6));
    INSERT INTO public.profiles (id, username, total_coins, item_lives, max_item_lives)
    VALUES (NEW.id, generated_username, 200, 2, 2);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ===================================
-- Bot Players table
-- Separate from profiles (which has FK to auth.users)
-- ===================================
CREATE TABLE IF NOT EXISTS public.bot_players (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL,
    current_presses INTEGER DEFAULT 0,
    target_presses INTEGER DEFAULT 0,
    activate_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ===================================
-- Bot All-Time records
-- Persists bot "personal bests" so they appear
-- in the all-time leaderboard like real players.
-- ===================================
CREATE TABLE IF NOT EXISTS public.bot_alltime (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL,
    personal_best INTEGER DEFAULT 0,
    personal_best_date TIMESTAMPTZ DEFAULT now()
);

-- ===================================
-- Generate daily bots
-- Creates bots with varied usernames, random activation
-- times between 01:00-21:00 CET, and press targets
-- based on username length.
-- Names are shuffled so no duplicates appear on the same day.
-- ===================================
CREATE OR REPLACE FUNCTION generate_daily_bots(bot_count INTEGER DEFAULT 20) RETURNS void AS $$
DECLARE
    i INTEGER;
    j INTEGER;
    bot_name TEXT;
    name_len INTEGER;
    max_presses INTEGER;
    midnight_utc TIMESTAMPTZ;
    temp TEXT;
    name_pool TEXT[] := ARRAY[
        -- Realistic gamertag-style usernames (the kind people actually pick)
        'xNolis', 'Jorgixx', 'YORCH', 'EsteCha7',
        'Chungo', 'JaimeBolo', 'Patyyy', 'Jimmy',
        'Lauri', 'DanielGar', 'Carlillos', 'Luci99',
        'Chanchus', 'Graciaaa', 'Kross', 'ReyesM',
        'Magellan', 'DanielVG', 'Jesuuus', 'Mariete',
        'DavidB', 'Abdellah', 'SaraDiaz', 'Puala',

        -- Common Spanish nicknames / real-sounding names
        'Alvaro', 'Andres', 'Blanca', 'Sergio', 'Adrian',
        'Paula', 'Laura', 'Martina', 'Marcos', 'Raul',
        'Irene', 'Sandra', 'Victor', 'Elena', 'Jorge',
        'Celia', 'Ines', 'Roberto', 'Gabriel', 'Claudia',
        'Ruben', 'Monica', 'Hector', 'Oscar', 'Miriam',
        'Samuel', 'Rocio', 'Alberto', 'Eva', 'Ivan',
        'Natalia', 'Rodrigo', 'Marina', 'Gonzalo', 'Andrea',

        -- Gamertag/nickname combos (realistic online handles)
        'DarkLeo', 'xShadow', 'LunaRay', 'ElPro99',
        'NightFox', 'Blaze97', 'Ninja42', 'StormX',
        'IceQueen', 'TheBoss7', 'Fenix_x', 'Ghost88',
        'Titan03', 'Raven_xd', 'Ace', 'NovaES',
        'Fury', 'Hawk_', 'Rebel7', 'SparkGG',
        'xDrako', 'FlashES', 'Turbo_', 'Lucky13',
        'Neon77', 'xZeroX', 'SombraGG', 'ElMago',
        'LoboXD', 'FuegoR', 'Rayoo', 'TruenoX',
        'ElJefe99', 'AstroGG', 'PixelX', 'DriftKing',

        -- User's friends / people-sounding names
        'Paco23', 'Manolin', 'Juancho', 'PepeG',
        'Joselu_', 'Kikeee', 'Quique7', 'ChemaR',
        'Javii', 'Franxo', 'DaniGM', 'Guillee',
        'Nachete', 'AlejandroM', 'JavierR', 'MarioGP',

        -- Internet culture / streamer-inspired (realistic fan names)
        'FanDeIbai', 'AuronFan', 'RubiusGG', 'GrefgXD',
        'IlloJuan', 'XokasLOL', 'elxokas_fan', 'ibaillan',

        -- Football fan tags (realistic)
        'CR7fan', 'MessiFan', 'HaalandGG', 'MbappeES',
        'AlonsoF1', 'SainzGP', 'RafaNadal', 'AlcarazFan',

        -- Creative handles people actually use
        'Yolanda_99', 'LaMaria', 'CarmenGG', 'IsabelR',
        'PedroXD', 'MiguelA', 'PilarGM', 'AntonioR',
        'FranGP', 'ManuGZ', 'AnaLu', 'SofiaM',
        'DiegoRS', 'AlexGG', 'MarcES', 'IzanXD',
        'HugoM', 'LuciaGM', 'PabloR', 'BrunoXD',

        -- More gamertag patterns
        'ElNano', 'MrRandom', 'ProPlayer1', 'GamerES',
        'EspartanoX', 'NinjaES', 'SamuraiGG', 'VikingXD',
        'PirataES', 'CowboyGG', 'RocketMan', 'StarBoy',
        'MoonWalk', 'SunRise', 'CloudNine', 'StormBorn',
        'WolfPack', 'BearGG', 'TigerES', 'LionXD',
        'HawkEye', 'EagleGG', 'PhoenixES', 'DragonXD',
        'KingPin', 'QueenBee', 'JokerGG', 'KnightES',

        -- More realistic mixed handles
        'Raulito', 'VictorGM', 'SergioXD', 'AdriES',
        'JorgeGP', 'ElenaR', 'RobertoGG', 'GabiM',
        'EvitaR', 'NataliaGP', 'SamuelES', 'RocioXD',
        'AlbertoGG', 'IvanES', 'OscarXD', 'RubenGM',
        'MonicaR', 'HectorGP', 'MiriamES', 'ClaudiaXD'
    ];
    pool_size INTEGER;
    used_names TEXT[] := ARRAY[]::TEXT[];
    suffix TEXT;
BEGIN
    -- Clear previous bots
    DELETE FROM bot_players;
    pool_size := array_length(name_pool, 1);

    -- Fisher-Yates shuffle to ensure no repeated base names
    FOR i IN REVERSE pool_size..2 LOOP
        j := 1 + floor(random() * i)::int;
        temp := name_pool[i];
        name_pool[i] := name_pool[j];
        name_pool[j] := temp;
    END LOOP;

    -- Midnight UTC today (which is 01:00 CET)
    midnight_utc := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';

    FOR i IN 1..LEAST(bot_count, pool_size) LOOP
        -- Pick the i-th name from the shuffled pool (guaranteed unique base)
        bot_name := name_pool[i];

        -- Final uniqueness check against already-used names this batch
        WHILE bot_name = ANY(used_names) LOOP
            bot_name := name_pool[i] || floor(random() * 999 + 1)::int::text;
        END LOOP;
        used_names := array_append(used_names, bot_name);

        name_len := length(bot_name);

        -- Press formula based on username length
        IF name_len <= 6 THEN
            max_presses := name_len * 3;
        ELSE
            max_presses := name_len * 2;
        END IF;

        INSERT INTO bot_players (username, current_presses, target_presses, activate_at)
        VALUES (
            bot_name,
            0,
            GREATEST(1, floor(random() * max_presses + 1)::int),
            -- Random activation between 00:00 UTC (01:00 CET) and 20:00 UTC (21:00 CET)
            midnight_utc + (interval '1 second' * floor(random() * 72000)::int)
        );
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===================================
-- Activate pending bots
-- Scheduled every 15 minutes by pg_cron.
-- Sets current_presses for bots whose activation time has passed.
-- ===================================
CREATE OR REPLACE FUNCTION activate_pending_bots() RETURNS void AS $$
BEGIN
    UPDATE bot_players
    SET current_presses = target_presses
    WHERE activate_at <= now()
      AND current_presses = 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===================================
-- Compute user rank among ALL players (real + bots)
-- Returns the 1-based rank position
-- ===================================
CREATE OR REPLACE FUNCTION compute_user_rank(p_presses INTEGER, p_safety INTEGER)
RETURNS INTEGER AS $$
DECLARE
    above_count INTEGER;
BEGIN
    IF p_presses <= 0 THEN
        RETURN NULL;
    END IF;

    SELECT COUNT(*) INTO above_count FROM (
        -- Real players with more presses
        SELECT 1 FROM profiles
        WHERE current_presses > p_presses
        UNION ALL
        -- Real players with same presses but lower safety (better)
        SELECT 1 FROM profiles
        WHERE current_presses = p_presses AND current_safety < p_safety
        UNION ALL
        -- Active bots with more presses
        SELECT 1 FROM bot_players
        WHERE current_presses > p_presses AND current_presses > 0
    ) combined;

    RETURN above_count + 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===================================
-- Leaderboard RPC function
-- Returns top 50 players (real + bots) + total active players count
-- ===================================
CREATE OR REPLACE FUNCTION get_leaderboard()
RETURNS JSON AS $$
DECLARE
    result JSON;
    total_players INTEGER;
    top_10_target INTEGER := 0;
    top_25_target INTEGER := 0;
    top_40_target INTEGER := 0;
    top_60_target INTEGER := 0;
    top_80_target INTEGER := 0;
BEGIN
    -- Count real players + active bots
    SELECT (
        (SELECT COUNT(*) FROM profiles WHERE current_presses > 0) +
        (SELECT COUNT(*) FROM bot_players WHERE current_presses > 0)
    ) INTO total_players;

    -- Calculate threshold targets from combined leaderboard
    IF total_players > 0 THEN
        SELECT current_presses INTO top_10_target FROM (
            SELECT current_presses FROM profiles WHERE current_presses > 0
            UNION ALL
            SELECT current_presses FROM bot_players WHERE current_presses > 0
        ) combined ORDER BY current_presses DESC LIMIT 1 OFFSET GREATEST(0, CEIL(total_players * 0.10) - 1);

        SELECT current_presses INTO top_25_target FROM (
            SELECT current_presses FROM profiles WHERE current_presses > 0
            UNION ALL
            SELECT current_presses FROM bot_players WHERE current_presses > 0
        ) combined ORDER BY current_presses DESC LIMIT 1 OFFSET GREATEST(0, CEIL(total_players * 0.25) - 1);

        SELECT current_presses INTO top_40_target FROM (
            SELECT current_presses FROM profiles WHERE current_presses > 0
            UNION ALL
            SELECT current_presses FROM bot_players WHERE current_presses > 0
        ) combined ORDER BY current_presses DESC LIMIT 1 OFFSET GREATEST(0, CEIL(total_players * 0.40) - 1);

        SELECT current_presses INTO top_60_target FROM (
            SELECT current_presses FROM profiles WHERE current_presses > 0
            UNION ALL
            SELECT current_presses FROM bot_players WHERE current_presses > 0
        ) combined ORDER BY current_presses DESC LIMIT 1 OFFSET GREATEST(0, CEIL(total_players * 0.60) - 1);

        SELECT current_presses INTO top_80_target FROM (
            SELECT current_presses FROM profiles WHERE current_presses > 0
            UNION ALL
            SELECT current_presses FROM bot_players WHERE current_presses > 0
        ) combined ORDER BY current_presses DESC LIMIT 1 OFFSET GREATEST(0, CEIL(total_players * 0.80) - 1);
    END IF;

    SELECT json_build_object(
        'players', COALESCE(
            (SELECT json_agg(r) FROM (
                SELECT username, current_presses FROM profiles WHERE current_presses > 0
                UNION ALL
                SELECT username, current_presses FROM bot_players WHERE current_presses > 0
                ORDER BY current_presses DESC
                LIMIT 50
            ) r),
            '[]'::json
        ),
        'total_players', total_players,
        'top_10_target', top_10_target,
        'top_25_target', top_25_target,
        'top_40_target', top_40_target,
        'top_60_target', top_60_target,
        'top_80_target', top_80_target
    ) INTO result;

    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===================================
-- All-Time Leaderboard RPC function
-- Returns top 50 players by personal_best (real + bots)
-- ===================================
DROP FUNCTION IF EXISTS get_alltime_leaderboard();
CREATE OR REPLACE FUNCTION get_alltime_leaderboard()
RETURNS TABLE (
    id UUID,
    username TEXT,
    personal_best INTEGER,
    personal_best_date TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT * FROM (
        -- Real players
        SELECT p.id, p.username, p.personal_best, p.personal_best_date
        FROM public.profiles p
        WHERE p.personal_best > 0
        UNION ALL
        -- Bot all-time records (use a NULL UUID so they blend in)
        SELECT NULL::UUID AS id, b.username, b.personal_best, b.personal_best_date
        FROM public.bot_alltime b
        WHERE b.personal_best > 0
    ) combined
    ORDER BY personal_best DESC, personal_best_date ASC
    LIMIT 50;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===================================
-- Daily reward function
-- Called at midnight by pg_cron
-- Awards coins based on position/percentile
-- Only users with current_presses > 0 get rewards
-- ===================================
CREATE OR REPLACE FUNCTION award_daily_rewards() RETURNS void AS $$
DECLARE
    total INTEGER;
    r RECORD;
    rank_pos INTEGER := 0;
    coins INTEGER;
BEGIN
    SELECT COUNT(*) INTO total FROM profiles WHERE current_presses > 0;
    
    -- Only run the reward loop if there are players with presses
    IF total > 0 THEN

    FOR r IN
        SELECT id, current_presses
        FROM profiles
        WHERE current_presses > 0
        ORDER BY current_presses DESC, current_safety ASC, last_press_time ASC
    LOOP
        rank_pos := rank_pos + 1;

        -- Determine coins by position/percentile
        IF rank_pos = 1 THEN coins := 500;
        ELSIF rank_pos <= CEIL(total * 0.10) THEN coins := 400;
        ELSIF rank_pos <= CEIL(total * 0.25) THEN coins := 300;
        ELSIF rank_pos <= CEIL(total * 0.40) THEN coins := 220;
        ELSIF rank_pos <= CEIL(total * 0.60) THEN coins := 160;
        ELSIF rank_pos <= CEIL(total * 0.80) THEN coins := 120;
        ELSE coins := 100;
        END IF;

        UPDATE profiles 
        SET 
            total_coins = total_coins + coins,
            personal_best = CASE 
                WHEN current_presses > personal_best THEN current_presses 
                ELSE personal_best 
            END,
            personal_best_date = CASE 
                WHEN current_presses > personal_best THEN now() 
                ELSE personal_best_date 
            END
        WHERE id = r.id;
    END LOOP;
    END IF;

    -- Save bot scores to all-time records before wiping
    -- For each active bot, insert or update its personal best
    INSERT INTO bot_alltime (username, personal_best, personal_best_date)
    SELECT bp.username, bp.current_presses, now()
    FROM bot_players bp
    WHERE bp.current_presses > 0
    ON CONFLICT DO NOTHING;

    -- Update existing bot_alltime entries if today's score is higher
    UPDATE bot_alltime ba
    SET personal_best = bp.current_presses,
        personal_best_date = now()
    FROM bot_players bp
    WHERE ba.username = bp.username
      AND bp.current_presses > ba.personal_best;

    -- Reset all players for the new day
    -- Refill their consumables up to their maximum purchased capacity
    UPDATE profiles SET
        current_presses = 0,
        current_safety = 100,
        item_lives = max_item_lives,
        item_shields = max_item_shields,
        item_freezes = max_item_freezes,
        is_exploded = false;

    -- Generate fresh bots for the new day
    PERFORM generate_daily_bots(20);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===================================
-- Delete own account (called from frontend)
-- SECURITY DEFINER so it can delete from auth.users
-- Profile row is auto-deleted via ON DELETE CASCADE
-- ===================================
CREATE OR REPLACE FUNCTION delete_own_account() RETURNS void AS $$
BEGIN
    DELETE FROM auth.users WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===================================
-- pg_cron: Schedule midnight reward (Spain time)
-- Make sure pg_cron extension is enabled first!
-- 23:00 UTC = 00:00 CET (Spain winter time)
-- ===================================
-- ENABLE EXTENSION FIRST (run in Supabase Dashboard > Database > Extensions)
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule the job
-- SELECT cron.schedule(
--     'award-daily-rewards',
--     '0 23 * * *',
--     'SELECT award_daily_rewards()'
-- );

-- Activate pending bots every 15 minutes
-- SELECT cron.schedule(
--     'activate-bots',
--     '*/15 * * * *',
--     'SELECT activate_pending_bots()'
-- );
