import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Torneo {
  id: string;
  nombre: string;
  fecha: string;
  lugar: string;
  hora: string;
  tatamis: number;
  inscripciones: number;
  estado: 'futuro' | 'en_progreso' | 'pasado';
  usuario_id?: string;
  created_at?: string;
}