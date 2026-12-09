-- ============================================================
-- NOTIFICATIONS TABLE FOR SEND-REMINDER FUNCTION
-- ============================================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL, -- 'mood_reminder', 'gratitude_reminder', 'streak_reminder', 'course_reminder', 'weekly_report', 'buddy_match', 'circle_activity'
  title text NOT NULL,
  body text NOT NULL,
  data jsonb DEFAULT '{}',
  read boolean DEFAULT false,
  read_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" 
ON public.notifications FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" 
ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications" 
ON public.notifications FOR INSERT WITH CHECK (true);

CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, read, created_at DESC);

-- Add realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- ============================================================
-- ADDITIONAL INDEXES FOR PERFORMANCE
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_buddy_preferences_active ON public.buddy_preferences(is_active);
CREATE INDEX IF NOT EXISTS idx_buddy_matches_status_expires ON public.buddy_matches(status, expires_at);
CREATE INDEX IF NOT EXISTS idx_circle_posts_circle_created ON public.circle_posts(circle_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_circle_comments_post_created ON public.circle_comments(post_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_circles_topic_active ON public.support_circles(topic, is_active);
CREATE INDEX IF NOT EXISTS idx_circle_members_circle_user ON public.circle_members(circle_id, user_id);

-- ============================================================
-- UPDATE TRIGGER FOR notification_preferences updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_notification_preferences_updated_at ON public.notification_preferences;
CREATE TRIGGER update_notification_preferences_updated_at
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_buddy_preferences_updated_at ON public.buddy_preferences;
CREATE TRIGGER update_buddy_preferences_updated_at
  BEFORE UPDATE ON public.buddy_preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();