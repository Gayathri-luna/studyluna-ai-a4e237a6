ALTER TABLE public.podcasts ADD COLUMN IF NOT EXISTS audio_url text;
ALTER TABLE public.podcasts ADD COLUMN IF NOT EXISTS source_url text;
COMMENT ON COLUMN public.podcasts.audio_url IS 'Official publisher HTTPS podcast enclosure for streaming; do not rehost without permission.';
COMMENT ON COLUMN public.podcasts.source_url IS 'Official episode page attribution.';