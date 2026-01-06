import { supabase } from "@/lib/supabase";
import { Inscripcion } from "@/domain/entities/Inscripcion";
import { IInscripcionRepository } from "@/domain/interfaces/IInscripcionRepository";
import { Judoka } from "@/domain/entities/Judoka";

export class SupabaseInscripcionRepository implements IInscripcionRepository {
  async crearInscripciones(inscripciones: Partial<Inscripcion>[]): Promise<Inscripcion[]> {
    const datosInsertar = inscripciones.map(i => ({
      torneo_categoria_id: i.torneo_categoria_id,
      judoka_id: i.judoka_id,
      peso_oficial: i.peso_oficial
    }));

    const { data, error } = await supabase
      .from('inscripciones')
      .insert(datosInsertar)
      .select();

    if (error) {
      console.error('Error inscripción masiva:', error.message);
      throw error;
    }

    return (data || []).map(d => new Inscripcion(
      d.id,
      d.torneo_categoria_id,
      d.judoka_id,
      d.peso_oficial,
      d.created_at ? new Date(d.created_at) : undefined
    ));
  }

  async crearInscripcion(inscripcion: Partial<Inscripcion>): Promise<Inscripcion> {
    const { data, error } = await supabase
      .from('inscripciones')
      .insert({
        torneo_categoria_id: inscripcion.torneo_categoria_id,
        judoka_id: inscripcion.judoka_id
      })
      .select()
      .single();

    if (error) {
      console.error('Error inscripción individual:', error.message);
      throw error;
    }

    return new Inscripcion(
      data.id,
      data.torneo_categoria_id,
      data.judoka_id
    );
  }


  async verificarInscripcion(judokaId: string, torneoId: string): Promise<boolean> {
    try {
      const { data: torneoCategoriasData, error: torneoError } = await supabase
        .from('torneo_categoria')
        .select('id')
        .eq('torneo_id', torneoId);
      
      if (torneoError) {
        console.error('Error obteniendo categorías del torneo:', torneoError);
        return false;
      }
      
      if (!torneoCategoriasData || torneoCategoriasData.length === 0) {
        return false;
      }
      
      const torneoCategoriaIds = torneoCategoriasData.map(tc => tc.id);
      
      const { data, error } = await supabase
        .from('inscripciones')
        .select('id')
        .eq('judoka_id', judokaId)
        .in('torneo_categoria_id', torneoCategoriaIds)
        .limit(1);
      
      if (error) {
        console.error('Error verificando inscripción:', error);
        return false;
      }
      
      return data && data.length > 0;
    } catch (error) {
      console.error('Error en verificarInscripcion:', error);
      return false;
    }
  }


  async obtenerInscripcionesPendientesEntrenador(
    entrenadorId: string, 
    torneoId: string
  ): Promise<{inscripcionId: string, judoka: Judoka, estado: string}[]> {
    try {
      
      const { data: perfil } = await supabase
        .from('perfiles')
        .select('club_id')
        .eq('id', entrenadorId)
        .single();
      
      if (!perfil?.club_id) return [];
      
      const { data, error } = await supabase
        .from('inscripciones')
        .select(`
          id,
          estado,
          judoka:judokas!inner(
            id,
            club_id,
            nombre,
            apellido,
            fecha_nacimiento,
            genero,
            cinturon,
            peso_habitual,
            puntos_ranking,
            activo,
            created_at
          ),
          torneo_categoria!inner(
            torneo_id
          )
        `)
        .eq('judoka.club_id', perfil.club_id)
        .eq('torneo_categoria.torneo_id', torneoId)
        .in('estado', ['pendiente_entrenador', 'pendiente_asociacion']);
      
      if (error) {
        console.error('Error obteniendo inscripciones pendientes:', error);
        return [];
      }
      
      return (data || []).map((item: any) => {
      const judokaData = item.judoka;
      
      return {
        inscripcionId: item.id,
        judoka: new Judoka(
          judokaData.id,
          judokaData.club_id,
          judokaData.nombre,
          judokaData.apellido,
          new Date(judokaData.fecha_nacimiento),
          judokaData.genero,
          judokaData.cinturon,
          judokaData.peso_habitual,
          judokaData.puntos_ranking,
          judokaData.activo,
          judokaData.created_at ? new Date(judokaData.created_at) : undefined
        ),
        estado: item.estado
      };});
      
    } catch (error) {
      console.error('Error en obtenerInscripcionesPendientesEntrenador:', error);
      return [];
    }
  }

  async aprobarInscripcionesPorEntrenador(inscripcionIds: string[]): Promise<void> {
    try {
      const { error } = await supabase
        .from('inscripciones')
        .update({ estado: 'pendiente_asociacion' })
        .in('id', inscripcionIds)
        .eq('estado', 'pendiente_entrenador');
      
      if (error) throw error;
    } catch (error) {
      console.error('Error aprobando inscripciones:', error);
      throw error;
    }
  }


  async obtenerInscripcionesPendientesAsociacion(torneoId: string): Promise<any[]> {
    try {
      const { data: torneoCategoriasData, error: torneoError } = await supabase
        .from('torneo_categoria')
        .select('id')
        .eq('torneo_id', torneoId);
      
      if (torneoError) {
        console.error('Error obteniendo categorías del torneo:', torneoError);
        throw torneoError;
      }
      
      if (!torneoCategoriasData || torneoCategoriasData.length === 0) {
        return [];
      }
      const torneoCategoriaIds = torneoCategoriasData.map(tc => tc.id);
      
      const { data, error } = await supabase
        .from('inscripciones')
        .select(`
          id,
          peso_oficial,
          estado,
          judoka_id,
          torneo_categoria_id,
          judokas (
            id,
            nombre,
            apellido,
            peso_habitual,
            genero,
            fecha_nacimiento,
            cinturon,
            club_id
          ),
          torneo_categoria (
            id,
            torneo_id,
            categoria_id,
            categorias (
              id,
              nombre,
              peso_maximo,
              edad,
              genero
            )
          )
        `)
        .eq('estado', 'pendiente_asociacion')
        .in('torneo_categoria_id', torneoCategoriaIds);

      if (error) {
        console.error('Error obteniendo inscripciones:', error);
        throw error;
      }
      
      const inscripcionesFiltradas = data?.filter(
        (inscripcion: any) => 
          inscripcion.torneo_categoria && 
          inscripcion.judokas
      ) || [];

      return inscripcionesFiltradas;
      
    } catch (error) {
      console.error('Error en obtenerInscripcionesPendientesAsociacion:', error);
      throw error;
    }
  }
  async actualizarPesoOficial(inscripcionId: string, pesoOficial: number): Promise<any> {
    const { data, error } = await supabase
      .from('inscripciones')
      .update({ peso_oficial: pesoOficial })
      .eq('id', inscripcionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  
  async descalificarJudoka(inscripcionId: string): Promise<any>  {
    const { data, error } = await supabase
      .from('inscripciones')
      .update({ estado: 'rechazada' })
      .eq('id', inscripcionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  
  async cambiarCategoriaJudoka(inscripcionId: string, nuevoTorneoCategoriaId: string): Promise<any>  {
    const { data: inscripcionActual, error: errorObtener } = await supabase
      .from('inscripciones')
      .select('judoka_id, peso_oficial')
      .eq('id', inscripcionId)
      .single();

    if (errorObtener) throw errorObtener;

    const { error: errorEliminar } = await supabase
      .from('inscripciones')
      .delete()
      .eq('id', inscripcionId);

    if (errorEliminar) throw errorEliminar;

    const { data: nuevaInscripcion, error: errorCrear } = await supabase
      .from('inscripciones')
      .insert({
        judoka_id: inscripcionActual.judoka_id,
        torneo_categoria_id: nuevoTorneoCategoriaId,
        peso_oficial: inscripcionActual.peso_oficial,
        estado: 'pendiente_asociacion'
      })
      .select()
      .single();

    if (errorCrear) throw errorCrear;
    return nuevaInscripcion;
  }

  async marcarComoPagado(inscripcionId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('inscripciones')
        .update({ 
          estado: 'aceptada'
        })
        .eq('id', inscripcionId);

      if (error) {
        console.error('Error marcando como pagado:', error);
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error en marcarComoPagado:', error);
      throw error;
    }
  }

  async desmarcarPago(inscripcionId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('inscripciones')
        .update({ 
          pago: false,
          estado: 'pendiente_asociacion'
        })
        .eq('id', inscripcionId);

      if (error) {
        console.error('Error desmarcando pago:', error);
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Error en desmarcarPago:', error);
      throw error;
    }
  }

  

}