import { supabase } from '@/lib/supabase';
import { Categoria } from '@/domain/entities/Categoria';
import { ICategoriaRepository } from '@/domain/interfaces/ICategoriaRepository';

export class SupabaseCategoriaRepository implements ICategoriaRepository {
  async obtenerPorEdadGenero(edad: string, genero: string): Promise<Categoria[]> {
    const { data, error } = await supabase
      .from('categorias')
      .select('*')
      .eq('edad', edad)
      .eq('genero', genero);

    if (error) throw error;

    return (data || []).map(item => new Categoria(
      item.id,
      item.nombre,
      item.genero,
      item.edad,
      item.peso_maximo
    ));
  }
}
