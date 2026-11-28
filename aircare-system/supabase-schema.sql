-- ==============================================================================
-- AirCare - Smart Air Pollution Monitoring & Environmental Awareness Platform
-- Supabase PostgreSQL Database Schema & Row-Level Security (RLS) Setup
-- EVS Engineering College Project
-- ==============================================================================

-- 1. Create pollution_reports table
CREATE TABLE IF NOT EXISTS public.pollution_reports (
    id TEXT PRIMARY KEY,
    reporter_name TEXT DEFAULT 'Anonymous Citizen',
    category TEXT NOT NULL,
    category_name TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'Medium' CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    location TEXT NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    description TEXT NOT NULL,
    photo_url TEXT,
    timestamp TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    status TEXT DEFAULT 'Pending Review' CHECK (status IN ('Pending Review', 'Under Investigation', 'Action Taken / Resolved', 'Dismissed')),
    admin_notes TEXT DEFAULT ''
);

-- 2. Indexes for fast filtering and time-series audit queries
CREATE INDEX IF NOT EXISTS idx_pollution_reports_timestamp ON public.pollution_reports (timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_pollution_reports_category ON public.pollution_reports (category);
CREATE INDEX IF NOT EXISTS idx_pollution_reports_status ON public.pollution_reports (status);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.pollution_reports ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policy: Allow anyone (anon) to read submitted pollution reports for public awareness
CREATE POLICY "Allow public read access for community reports"
    ON public.pollution_reports
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- 5. RLS Policy: Allow any citizen (anon) to insert new pollution reports
CREATE POLICY "Allow public citizen report submissions"
    ON public.pollution_reports
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- 6. RLS Policy: Allow updates (status changes and admin investigation notes)
CREATE POLICY "Allow report status updates"
    ON public.pollution_reports
    FOR UPDATE
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

-- ==============================================================================
-- Seed Demonstration Records for College Viva
-- ==============================================================================

INSERT INTO public.pollution_reports 
(id, reporter_name, category, category_name, severity, location, latitude, longitude, description, photo_url, timestamp, status, admin_notes)
VALUES
(
    'AC-2026-1042',
    'Aarav Sharma',
    'garbage_burning',
    'Open Garbage & Biomass Burning',
    'High',
    'Sector 62, Noida, Near Industrial Bypass',
    28.6280,
    77.3649,
    'Continuous open burning of dry municipal solid waste and plastic packaging near the canal road causing dense black smoke and eye stinging.',
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80',
    NOW() - INTERVAL '1 day',
    'Under Investigation',
    'Notified local municipal ward sanitary inspector for spot inspection.'
),
(
    'AC-2026-1039',
    'Anonymous Citizen',
    'construction_dust',
    'Uncovered Construction & Demolition Dust',
    'Medium',
    'Whitefield Main Road, Bengaluru',
    12.9698,
    77.7500,
    'Major commercial high-rise excavation without mandatory anti-smog water sprinklers or green tarpaulin dust barriers. Heavy dust plumes.',
    'https://images.unsplash.com/photo-1590247813693-5541d1c609fd?w=600&auto=format&fit=crop&q=80',
    NOW() - INTERVAL '2 days',
    'Action Taken / Resolved',
    'Developer mandated to erect 6m green barricades and deploy water misting cannon.'
),
(
    'AC-2026-1031',
    'Priya Iyer',
    'industrial_emission',
    'Industrial Chimney / Toxic Smoke',
    'Critical',
    'Manali Industrial Corridor, Chennai',
    13.1667,
    80.2667,
    'Pungent sulfur-smelling yellow chemical smoke venting from chemical plant chimney during night hours.',
    'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?w=600&auto=format&fit=crop&q=80',
    NOW() - INTERVAL '3 days',
    'Pending Review',
    'Awaiting baseline Continuous Emission Monitoring System (CEMS) telemetry cross-verification.'
)
ON CONFLICT (id) DO NOTHING;
