-- ===================================
-- 1. Compute User All-Time Rank (including bots)
-- ===================================
CREATE OR REPLACE FUNCTION compute_alltime_user_rank(p_personal_best INTEGER)
RETURNS INTEGER AS $$
DECLARE
    above_count INTEGER;
BEGIN
    IF p_personal_best <= 0 THEN
        RETURN NULL;
    END IF;

    SELECT COUNT(*) INTO above_count FROM (
        -- Real players with higher personal best
        SELECT 1 FROM profiles
        WHERE personal_best > p_personal_best
        UNION ALL
        -- Bots with higher personal best
        SELECT 1 FROM bot_alltime
        WHERE personal_best > p_personal_best
    ) combined;

    RETURN above_count + 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ===================================
-- 2. Search Players (including bots)
-- ===================================
CREATE OR REPLACE FUNCTION search_players(p_query TEXT)
RETURNS TABLE (
    username TEXT,
    current_presses INTEGER,
    current_safety INTEGER,
    personal_best INTEGER,
    personal_best_date TIMESTAMPTZ,
    is_bot BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT * FROM (
        -- Real profiles
        SELECT p.username, p.current_presses, p.current_safety, p.personal_best, p.personal_best_date, FALSE as is_bot
        FROM profiles p
        WHERE p.username ILIKE '%' || p_query || '%'
        
        UNION ALL
        
        -- Bots (daily + all time merged)
        SELECT 
            COALESCE(bp.username, ba.username) AS username,
            COALESCE(bp.current_presses, 0) AS current_presses,
            100 AS current_safety,
            COALESCE(ba.personal_best, 0) AS personal_best,
            ba.personal_best_date AS personal_best_date,
            TRUE as is_bot
        FROM bot_players bp
        FULL OUTER JOIN bot_alltime ba ON bp.username = ba.username
        WHERE COALESCE(bp.username, ba.username) ILIKE '%' || p_query || '%'
    ) combined
    ORDER BY personal_best DESC
    LIMIT 20;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
