-- =====================================================================
-- SOLUCIÓN DE BOTS DUPLICADOS EN ALL-TIME
-- =====================================================================

-- 1. Eliminar todos los registros duplicados en bot_alltime.
-- Solo se conservará el récord más alto (el best personal de mayor valor) para cada bot.
DELETE FROM public.bot_alltime
WHERE id IN (
    SELECT id FROM (
        SELECT id, row_number() OVER (PARTITION BY username ORDER BY personal_best DESC, personal_best_date DESC) as rn
        FROM public.bot_alltime
    ) t
    WHERE t.rn > 1
);

-- 2. Asegurarnos de que la tabla bot_alltime tiene la restricción UNIQUE para el nombre de usuario
-- Esto evitará de forma permanente que cada medianoche vuelvan a entrar duplicados al asignar las recompensas.
ALTER TABLE public.bot_alltime DROP CONSTRAINT IF EXISTS bot_alltime_username_key;
ALTER TABLE public.bot_alltime ADD CONSTRAINT bot_alltime_username_key UNIQUE (username);

-- 3. Modificamos la funcion para que use "ON CONFLICT (username)" en vez de "ON CONFLICT DO NOTHING"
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
    INSERT INTO bot_alltime (username, personal_best, personal_best_date)
    SELECT bp.username, bp.current_presses, now()
    FROM bot_players bp
    WHERE bp.current_presses > 0
    ON CONFLICT (username) DO NOTHING;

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
