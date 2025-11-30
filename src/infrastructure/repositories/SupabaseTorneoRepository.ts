import { supabase } from '@/lib/supabase';
import { Torneo } from '@/domain/entities/Torneo';
import { ITorneoRepository } from '@/domain/interfaces/ITorneoRepository';

export class SupabaseTorneoRepository implements ITorneoRepository {
    async crear(torneo: Torneo): Promise<Torneo> {
    const { data, error } = await supabase
      .from('torneos')
      .insert([{
        nombre: torneo.nombre,
        fecha_evento: torneo.fecha.toISOString().split('T')[0],
        fecha_limite_inscripcion: torneo.limite_inscripcion.toISOString().split('T')[0],
        ubicacion: torneo.lugar,
        hora_inicio: torneo.hora,
        num_tatamis: torneo.tatamis
      }])
      .select()
      .single();

    if (error) throw error;

    return new Torneo(
      data.id,
      data.nombre,
      new Date(data.fecha),
      new Date(data.fecha_limite_inscripcion),
      data.lugar,
      data.hora,
      data.tatamis
    );
  }
  async asignarCategorias(torneoId: string, categoriaIds: string[]): Promise<boolean> {
    const datosParaInsertar = categoriaIds.map(catId => ({
      torneo_id: torneoId,
      categoria_id: catId
    }));

    const { error } = await supabase
      .from('torneo_categoria') 
      .insert(datosParaInsertar);

    if (error) {
      console.error('Error al asignar categorías:', error);
      throw new Error(error.message);
    }

    return true;
  }
}