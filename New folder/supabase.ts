
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yymkizfjerofnijfslsi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl5bWtpemZqZXJvZm5pamZzbHNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxODUxMDUsImV4cCI6MjA4Mjc2MTEwNX0.fi7s2vjkZLWszJUmEmjoQdpKyJYqHbn9kTiAEi4gOPs';

export const supabase = createClient(supabaseUrl, supabaseKey);
