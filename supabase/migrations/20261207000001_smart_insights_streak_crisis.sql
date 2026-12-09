-- ============================================================
-- SMART MOOD INSIGHTS, STREAK PROTECTION, CRISIS DETECTION
-- ============================================================

-- 1. Add streak_freezes to user_xp
ALTER TABLE public.user_xp 
ADD COLUMN IF NOT EXISTS streak_freezes integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS last_freeze_used date,
ADD COLUMN IF NOT EXISTS total_freezes_earned integer DEFAULT 1;

-- 2. Add crisis detection log table
CREATE TABLE IF NOT EXISTS public.crisis_detections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id uuid REFERENCES public.chat_conversations(id) ON DELETE SET NULL,
  message_content text NOT NULL,
  detected_keywords text[] NOT NULL,
  resources_shown boolean DEFAULT false,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.crisis_detections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own crisis detections" 
ON public.crisis_detections FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert crisis detections" 
ON public.crisis_detections FOR INSERT WITH CHECK (true);

-- 3. Add mood insights cache table
CREATE TABLE IF NOT EXISTS public.mood_insights_cache (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  insights jsonb NOT NULL,
  generated_at timestamptz DEFAULT now() NOT NULL,
  expires_at timestamptz NOT NULL
);

ALTER TABLE public.mood_insights_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own insights" 
ON public.mood_insights_cache FOR SELECT USING (auth.uid() = user_id);

-- 4. Add journal prompts cache
CREATE TABLE IF NOT EXISTS public.journal_prompts_cache (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  prompts jsonb NOT NULL,
  generated_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.journal_prompts_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own prompts" 
ON public.journal_prompts_cache FOR SELECT USING (auth.uid() = user_id);

-- 5. Add buddy matching tables
CREATE TABLE IF NOT EXISTS public.buddy_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  timezone text,
  preferred_checkin_time time,
  goals text[],
  interests text[],
  communication_style text, -- 'text', 'voice', 'both'
  looking_for text, -- 'accountability', 'support', 'friendship', 'any'
  is_active boolean DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.buddy_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own buddy preferences" 
ON public.buddy_preferences FOR ALL USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.buddy_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user2_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'pending', -- 'pending', 'accepted', 'declined', 'expired'
  matched_at timestamptz DEFAULT now(),
  accepted_at timestamptz,
  expires_at timestamptz,
  UNIQUE(user1_id, user2_id)
);

ALTER TABLE public.buddy_matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own matches" 
ON public.buddy_matches FOR SELECT USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Users can update own matches" 
ON public.buddy_matches FOR UPDATE USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- 6. Add support circles tables
CREATE TABLE IF NOT EXISTS public.support_circles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL, -- 'anxiety', 'depression', 'burnout', 'grief', 'general', 'trauma', 'addiction', 'relationships'
  name text NOT NULL,
  description text,
  max_members integer DEFAULT 12,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.support_circles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active circles" 
ON public.support_circles FOR SELECT USING (is_active = true);

CREATE TABLE IF NOT EXISTS public.circle_members (
  circle_id uuid REFERENCES public.support_circles(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL, -- anonymous handle
  joined_at timestamptz DEFAULT now(),
  is_moderator boolean DEFAULT false,
  notifications_enabled boolean DEFAULT true,
  PRIMARY KEY (circle_id, user_id)
);

ALTER TABLE public.circle_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view circle members" 
ON public.circle_members FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.circle_members cm WHERE cm.circle_id = circle_members.circle_id AND cm.user_id = auth.uid())
);

CREATE POLICY "Users can join circles" 
ON public.circle_members FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave circles" 
ON public.circle_members FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.circle_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id uuid REFERENCES public.support_circles(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  is_anonymous boolean DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.circle_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view circle posts" 
ON public.circle_posts FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.circle_members cm WHERE cm.circle_id = circle_posts.circle_id AND cm.user_id = auth.uid())
);

CREATE POLICY "Members can create posts" 
ON public.circle_posts FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.circle_members cm WHERE cm.circle_id = circle_posts.circle_id AND cm.user_id = auth.uid())
);

CREATE TABLE IF NOT EXISTS public.circle_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES public.circle_posts(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  is_anonymous boolean DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.circle_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view comments" 
ON public.circle_comments FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.circle_posts cp
    JOIN public.circle_members cm ON cm.circle_id = cp.circle_id
    WHERE cp.id = circle_comments.post_id AND cm.user_id = auth.uid()
  )
);

CREATE POLICY "Members can comment" 
ON public.circle_comments FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.circle_posts cp
    JOIN public.circle_members cm ON cm.circle_id = cp.circle_id
    WHERE cp.id = circle_comments.post_id AND cm.user_id = auth.uid()
  )
);

-- 7. Add notification preferences
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  mood_reminder boolean DEFAULT true,
  mood_reminder_time time DEFAULT '20:00',
  gratitude_reminder boolean DEFAULT true,
  gratitude_reminder_time time DEFAULT '19:00',
  streak_reminder boolean DEFAULT true,
  course_reminder boolean DEFAULT false,
  course_reminder_time time DEFAULT '10:00',
  buddy_checkin boolean DEFAULT true,
  circle_activity boolean DEFAULT true,
  weekly_report boolean DEFAULT true,
  weekly_report_day integer DEFAULT 0, -- 0 = Sunday
  push_enabled boolean DEFAULT true,
  email_enabled boolean DEFAULT false,
  timezone text DEFAULT 'UTC',
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own notification preferences" 
ON public.notification_preferences FOR ALL USING (auth.uid() = user_id);

-- 8. Add data export requests
CREATE TABLE IF NOT EXISTS public.data_export_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  format text DEFAULT 'json', -- 'json', 'csv'
  status text DEFAULT 'pending', -- 'pending', 'processing', 'ready', 'failed'
  file_url text,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  completed_at timestamptz
);

ALTER TABLE public.data_export_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own export requests" 
ON public.data_export_requests FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create export requests" 
ON public.data_export_requests FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 9. Insert default support circles
INSERT INTO public.support_circles (topic, name, description, max_members) VALUES
('anxiety', 'Anxiety Support Circle', 'A safe space to share experiences and coping strategies for anxiety', 12),
('depression', 'Depression Support Circle', 'Connect with others who understand depression', 12),
('burnout', 'Burnout Recovery Circle', 'Support for workplace and life burnout recovery', 10),
('grief', 'Grief & Loss Circle', 'A compassionate space for processing grief and loss', 10),
('general', 'General Wellness Circle', 'Open discussion about mental wellness and self-care', 15),
('trauma', 'Trauma Healing Circle', 'Support for trauma recovery and PTSD', 8),
('addiction', 'Recovery Support Circle', 'Peer support for addiction recovery', 10),
('relationships', 'Healthy Relationships Circle', 'Discuss relationship challenges and growth', 10)
ON CONFLICT DO NOTHING;

-- 10. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_crisis_detections_user ON public.crisis_detections(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mood_insights_cache_expires ON public.mood_insights_cache(expires_at);
CREATE INDEX IF NOT EXISTS idx_buddy_matches_status ON public.buddy_matches(status, expires_at);
CREATE INDEX IF NOT EXISTS idx_circle_members_user ON public.circle_members(user_id);
CREATE INDEX IF NOT EXISTS idx_circle_posts_circle ON public.circle_posts(circle_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_circle_comments_post ON public.circle_comments(post_id, created_at);