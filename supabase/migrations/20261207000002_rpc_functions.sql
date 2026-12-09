-- ============================================================
-- RPC FUNCTIONS FOR STREAK FREEZE AND OTHER OPERATIONS
-- ============================================================

-- Use streak freeze (atomic operation)
CREATE OR REPLACE FUNCTION public.use_streak_freeze(_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result boolean := false;
BEGIN
  UPDATE public.user_xp
  SET streak_freezes = streak_freezes - 1,
      last_freeze_used = CURRENT_DATE
  WHERE user_id = _user_id 
    AND streak_freezes > 0;
  
  GET DIAGNOSTICS result = ROW_COUNT;
  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.use_streak_freeze(uuid) TO authenticated;

-- Award XP (existing but ensure it exists)
CREATE OR REPLACE FUNCTION public.award_xp(_event_type text, _description text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_xp_earned integer;
  v_new_total integer;
  v_new_level integer;
  v_badges_unlocked text[] := '{}';
  v_streak_days integer;
  v_longest_streak integer;
  v_last_activity date;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  -- XP values per event type
  v_xp_earned := CASE _event_type
    WHEN 'mood_log' THEN 10
    WHEN 'gratitude' THEN 5
    WHEN 'meditation' THEN 15
    WHEN 'course_lesson' THEN 20
    WHEN 'course_complete' THEN 50
    WHEN 'community_post' THEN 10
    WHEN 'community_comment' THEN 5
    WHEN 'daily_login' THEN 5
    WHEN 'streak_freeze_used' THEN 0
    ELSE 5
  END;

  -- Get or create user XP record
  INSERT INTO public.user_xp (user_id, xp_total, level, streak_days, longest_streak, last_activity_date, updated_at)
  VALUES (v_user_id, 0, 1, 0, 0, CURRENT_DATE, now())
  ON CONFLICT (user_id) DO NOTHING;

  -- Get current stats
  SELECT xp_total, level, streak_days, longest_streak, last_activity_date
  INTO v_new_total, v_new_level, v_streak_days, v_longest_streak, v_last_activity
  FROM public.user_xp WHERE user_id = v_user_id;

  -- Update streak if this is a new day
  IF v_last_activity < CURRENT_DATE THEN
    IF v_last_activity = CURRENT_DATE - 1 THEN
      v_streak_days := v_streak_days + 1;
    ELSE
      v_streak_days := 1;
    END IF;
    v_longest_streak := GREATEST(v_longest_streak, v_streak_days);
  END IF;

  v_new_total := v_new_total + v_xp_earned;
  v_new_level := FLOOR(v_new_total / 100) + 1;

  -- Check for badge unlocks
  IF v_streak_days = 7 AND NOT EXISTS (SELECT 1 FROM public.user_badges WHERE user_id = v_user_id AND badge_id = 'week_warrior') THEN
    INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_user_id, 'week_warrior');
    v_badges_unlocked := array_append(v_badges_unlocked, 'week_warrior');
  END IF;
  IF v_streak_days = 30 AND NOT EXISTS (SELECT 1 FROM public.user_badges WHERE user_id = v_user_id AND badge_id = 'month_master') THEN
    INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_user_id, 'month_master');
    v_badges_unlocked := array_append(v_badges_unlocked, 'month_master');
  END IF;
  IF v_new_total >= 500 AND NOT EXISTS (SELECT 1 FROM public.user_badges WHERE user_id = v_user_id AND badge_id = 'xp_500') THEN
    INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_user_id, 'xp_500');
    v_badges_unlocked := array_append(v_badges_unlocked, 'xp_500');
  END IF;

  -- Update XP record
  UPDATE public.user_xp
  SET xp_total = v_new_total,
      level = v_new_level,
      streak_days = v_streak_days,
      longest_streak = v_longest_streak,
      last_activity_date = CURRENT_DATE,
      updated_at = now()
  WHERE user_id = v_user_id;

  -- Log XP event
  INSERT INTO public.xp_events (user_id, event_type, xp_earned, description)
  VALUES (v_user_id, _event_type, v_xp_earned, _description);

  RETURN jsonb_build_object(
    'xp_earned', v_xp_earned,
    'new_total', v_new_total,
    'new_level', v_new_level,
    'streak_days', v_streak_days,
    'badges_unlocked', v_badges_unlocked
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.award_xp(text, text) TO authenticated;

-- Toggle post like
CREATE OR REPLACE FUNCTION public.toggle_post_like(_post_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_liked boolean;
  v_likes_count integer;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  -- Check if already liked
  SELECT EXISTS(SELECT 1 FROM public.post_likes WHERE post_id = _post_id AND user_id = v_user_id)
  INTO v_liked;

  IF v_liked THEN
    DELETE FROM public.post_likes WHERE post_id = _post_id AND user_id = v_user_id;
    UPDATE public.community_posts SET likes_count = likes_count - 1 WHERE id = _post_id;
    v_liked := false;
  ELSE
    INSERT INTO public.post_likes (post_id, user_id) VALUES (_post_id, v_user_id);
    UPDATE public.community_posts SET likes_count = likes_count + 1 WHERE id = _post_id;
    v_liked := true;
  END IF;

  SELECT likes_count INTO v_likes_count FROM public.community_posts WHERE id = _post_id;

  RETURN jsonb_build_object('liked', v_liked, 'likes_count', v_likes_count);
END;
$$;

GRANT EXECUTE ON FUNCTION public.toggle_post_like(uuid) TO authenticated;

-- Handle new user (create profile, XP record, default preferences)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (id, display_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', 'Friend'), NEW.email)
  ON CONFLICT (id) DO NOTHING;

  -- Create XP record
  INSERT INTO public.user_xp (user_id, xp_total, level, streak_days, longest_streak, last_activity_date)
  VALUES (NEW.id, 0, 1, 0, 0, CURRENT_DATE)
  ON CONFLICT (user_id) DO NOTHING;

  -- Create notification preferences
  INSERT INTO public.notification_preferences (user_id, timezone)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC'))
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Trigger for new user
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();