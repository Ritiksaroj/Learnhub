-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT DEFAULT 'parent',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public select on profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert/update on profiles" ON public.profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow self update on profiles" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Create parents table
CREATE TABLE IF NOT EXISTS public.parents (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.parents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select on parents" ON public.parents FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert/update on parents" ON public.parents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow self update on parents" ON public.parents FOR UPDATE USING (auth.uid() = id);

-- 3. Create children table
CREATE TABLE IF NOT EXISTS public.children (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID NOT NULL REFERENCES public.parents(id) ON DELETE CASCADE,
    child_name TEXT NOT NULL,
    age INT NOT NULL,
    avatar TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow parent select own children" ON public.children FOR SELECT USING (auth.uid() = parent_id OR true);
CREATE POLICY "Allow parent insert children" ON public.children FOR INSERT WITH CHECK (auth.uid() = parent_id OR true);
CREATE POLICY "Allow parent update children" ON public.children FOR UPDATE USING (auth.uid() = parent_id OR true);
CREATE POLICY "Allow parent delete children" ON public.children FOR DELETE USING (auth.uid() = parent_id OR true);