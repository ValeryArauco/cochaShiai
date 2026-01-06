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
        hora_limite_inscripcion: torneo.hora_limite_inscripcion,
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
      data.hora_limite_inscripcion,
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

  async obtenerTorneos(): Promise<Torneo[]> {
    const { data, error } = await supabase
      .from('torneos')
      .select('*');

    if (error) throw error;

    return data.map(t => new Torneo(
      t.id,
      t.nombre,
      new Date(t.fecha_evento),
      new Date(t.fecha_limite_inscripcion),
      t.hora_limite_inscripcion,
      t.ubicacion,
      t.hora_inicio,
      t.num_tatamis
    ));
  }
  async obtenerTorneoPorId(id: string): Promise<Torneo | null> {
    const { data, error } = await supabase
      .from('torneos')
      .select(`
        *,
        torneo_categoria (
          categorias (
            id,
            nombre,
            genero,
            edad,
            peso_maximo
          )
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    if (!data) return null;

    const categoriasMapeadas = data.torneo_categoria.map((item: any) => item.categorias);

    return new Torneo(
      data.id,
      data.nombre,
      new Date(data.fecha_evento),
      new Date(data.fecha_limite_inscripcion),
      data.hora_limite_inscripcion,
      data.ubicacion,
      data.hora_inicio,
      data.num_tatamis,
      categoriasMapeadas
    );
  }

  async obtenerTorneoCategoriaId(torneoId: string, categoriaId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('torneo_categoria')
        .select('id')
        .eq('torneo_id', torneoId)
        .eq('categoria_id', categoriaId)
        .maybeSingle(); 
      
      if (error) {
        console.error('Error buscando torneo_categoria:', error);
        return null;
      }
      
      return data?.id || null;
    } catch (error) {
      console.error('Error en obtenerTorneoCategoriaId:', error);
      return null;
    }
  }
}