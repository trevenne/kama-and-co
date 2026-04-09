import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jsxltbjfvulbhmcbxngm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpzeGx0YmpmdnVsYmhtY2J4bmdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4NzAxMzgsImV4cCI6MjA5MDQ0NjEzOH0.a_io-s_lThtMchYmoPWOGqYsP-vI-y2FimKlip2SsNA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);