-- Supabase Schema and RLS Policies for Study Race

-- 1. Profiles Table
CREATE TABLE profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    avatar TEXT,
    xp INTEGER DEFAULT 0 NOT NULL,
    level INTEGER DEFAULT 1 NOT NULL,
    streak INTEGER DEFAULT 0 NOT NULL,
    last_activity_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 2. Subjects Table
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    icon TEXT,
    order_index INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 3. Chapters Table
CREATE TABLE chapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    order_index INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(subject_id, name)
);

-- 4. Chapter Completions Table
CREATE TABLE chapter_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    chapter_id UUID REFERENCES chapters(id) ON DELETE CASCADE,
    completed BOOLEAN DEFAULT FALSE NOT NULL,
    reward_claimed BOOLEAN DEFAULT FALSE NOT NULL,
    note TEXT,
    completed_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, chapter_id)
);

-- 5. Activities Table
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    chapter_id UUID REFERENCES chapters(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 6. Game Settings Table
CREATE TABLE game_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-------------------------------------------------------------------------------

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapter_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: Anyone can read, users can update their own display_name and avatar.
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own non-game stats" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Subjects & Chapters: Anyone can read
CREATE POLICY "Subjects are viewable by everyone" ON subjects FOR SELECT USING (true);
CREATE POLICY "Chapters are viewable by everyone" ON chapters FOR SELECT USING (true);

-- Chapter Completions: Anyone can read, users can insert/update their own.
CREATE POLICY "Chapter completions are viewable by everyone" ON chapter_completions FOR SELECT USING (true);
CREATE POLICY "Users can insert their own completions" ON chapter_completions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own completions" ON chapter_completions FOR UPDATE USING (auth.uid() = user_id);

-- Activities: Anyone can read. No insert policy means clients CANNOT insert activities.
CREATE POLICY "Activities are viewable by everyone" ON activities FOR SELECT USING (true);

-- Game Settings: Anyone can read.
CREATE POLICY "Game settings are viewable by everyone" ON game_settings FOR SELECT USING (true);

-------------------------------------------------------------------------------
-- SECURITY TRIGGERS
-------------------------------------------------------------------------------

-- A. Protect Profiles (Prevent clients from modifying game stats)
CREATE OR REPLACE FUNCTION protect_profile_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- If the role is 'authenticated' or 'anon' (i.e. not postgres/service_role), ignore malicious stat updates
    IF current_user != 'postgres' THEN
        NEW.xp := OLD.xp;
        NEW.level := OLD.level;
        NEW.streak := OLD.streak;
        NEW.last_activity_date := OLD.last_activity_date;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_profile_update
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION protect_profile_stats();

-------------------------------------------------------------------------------
-- UNIFIED CHAPTER COMPLETION SECURITY & GAME LOGIC TRIGGER
-------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION handle_chapter_completion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    xp_gain INTEGER := 100;
    current_xp INTEGER;
    current_level INTEGER;
    new_level INTEGER;
    last_active DATE;
    current_streak INTEGER;
    today DATE := CURRENT_DATE;
    yesterday DATE := CURRENT_DATE - INTERVAL '1 day';
    user_display_name TEXT;
    subject_name TEXT;
    chapter_name TEXT;
BEGIN
    -- 1. STRICT COLUMN SECURITY ENFORCEMENT
    IF TG_OP = 'UPDATE' THEN
        -- Prevent un-completing a chapter
        IF OLD.completed = TRUE AND NEW.completed = FALSE THEN
            RAISE EXCEPTION 'Cannot un-complete a chapter. You may only edit the note.';
        END IF;

        -- Protect reward_claimed from client manipulation
        IF OLD.reward_claimed = TRUE THEN
            NEW.reward_claimed := TRUE;
        ELSE
            NEW.reward_claimed := FALSE; 
        END IF;
    END IF;

    IF TG_OP = 'INSERT' THEN
        NEW.reward_claimed := FALSE;
    END IF;

    -- 2. GAME LOGIC (ATOMIC REWARDS)
    -- Only proceed if newly completed and reward wasn't claimed yet
    IF NEW.completed = TRUE AND NEW.reward_claimed = FALSE THEN
        
        -- Lock the reward so it can never be claimed again
        NEW.reward_claimed := TRUE;
        
        IF NEW.completed_at IS NULL THEN
            NEW.completed_at := NOW();
        END IF;

        -- Lock the profile row for update to prevent concurrent XP races
        SELECT xp, level, last_activity_date, streak, display_name 
        INTO current_xp, current_level, last_active, current_streak, user_display_name
        FROM profiles 
        WHERE id = NEW.user_id
        FOR UPDATE;

        -- Streak Logic
        IF last_active IS NULL OR last_active < yesterday THEN
            current_streak := 1;
        ELSIF last_active = yesterday THEN
            current_streak := current_streak + 1;
        END IF;

        -- XP & Level Calculation
        current_xp := current_xp + xp_gain;
        new_level := (current_xp / 100) + 1;

        -- Update Profile (runs as postgres due to SECURITY DEFINER, so it passes protect_profile_stats)
        UPDATE profiles SET 
            xp = current_xp,
            level = new_level,
            streak = current_streak,
            last_activity_date = today
        WHERE id = NEW.user_id;

        -- Fetch Chapter Info
        SELECT c.name, s.name INTO chapter_name, subject_name 
        FROM chapters c JOIN subjects s ON c.subject_id = s.id 
        WHERE c.id = NEW.chapter_id;

        -- Generate Activities (bypasses RLS)
        INSERT INTO activities (user_id, activity_type, chapter_id, description)
        VALUES (NEW.user_id, 'chapter_complete', NEW.chapter_id, user_display_name || ' completed ' || subject_name || ' — ' || chapter_name);

        IF new_level > current_level THEN
            INSERT INTO activities (user_id, activity_type, description)
            VALUES (NEW.user_id, 'level_up', '🚀 ' || user_display_name || ' reached Level ' || new_level);
        END IF;

    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

-- Must fire BEFORE so we can safely modify NEW and enforce constraints before row is saved
CREATE TRIGGER on_chapter_completion_logic
    BEFORE INSERT OR UPDATE ON chapter_completions
    FOR EACH ROW
    EXECUTE FUNCTION handle_chapter_completion();
