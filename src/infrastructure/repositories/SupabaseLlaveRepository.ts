import { supabase } from "@/lib/supabase";
import { Llave } from "@/domain/entities/Llave";
import { ILlaveRepository } from "@/domain/interfaces/ILlaveRepository";
import { Judoka } from "@/domain/entities/Judoka";
import { Combate } from "@/domain/entities/Combate";

export class SupabaseLlaveRepository implements ILlaveRepository {

  async generarLlavesCategoria(torneoCategoriaId: string): Promise<Llave | null> {
    try {
     
      const participantes = await this.obtenerParticipantesAprobados(torneoCategoriaId);
      
      if (participantes.length < 2) {
        throw new Error('Se necesitan al menos 2 participantes para generar llaves');
      }
      const participantesOrdenados = this.aplicarSeeding(participantes);
      const numParticipantes = participantesOrdenados.length;
      const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(numParticipantes)));
      const numByes = nextPowerOf2 - numParticipantes;

      const estructura = this.generarEstructuraBracket(participantesOrdenados, nextPowerOf2, numByes);

      const { data: llave, error: llaveError } = await supabase
        .from('llaves')
        .insert({
          torneo_categoria_id: torneoCategoriaId,
          estructura: estructura,
          num_participantes: numParticipantes,
          tipo_bracket: 'single_elimination'
        })
        .select()
        .single();

      if (llaveError) throw llaveError;

      await this.crearCombatesIniciales(llave.id, estructura);

      return llave;
      
    } catch (error) {
      console.error('Error generando llaves:', error);
      throw error;
    }
  }

  private async obtenerParticipantesAprobados(torneoCategoriaId: string): Promise<Judoka[]> {
    const { data, error } = await supabase
      .from('inscripciones')
      .select(`
        judokas (
          id,
          nombre,
          apellido,
          club_id,
          puntos_ranking,
          genero,
          cinturon,
          peso_habitual,
          fecha_nacimiento,
          activo
        )
      `)
      .eq('torneo_categoria_id', torneoCategoriaId)
      .eq('estado', 'aceptada')

    if (error) throw error;

    return data.map((inscripcion: any) => inscripcion.judokas);
  }

  
  private aplicarSeeding(participantes: Judoka[]): Judoka[] {
    return [...participantes].sort((a, b) => (b.puntos_ranking || 0) - (a.puntos_ranking || 0));
  }

  
  private generarEstructuraBracket(
    participantes: Judoka[], 
    tamañoBracket: number,
    numByes: number
  ): any {
    const posiciones: (Judoka | null)[] = new Array(tamañoBracket).fill(null);
    
    if (participantes.length >= 1) posiciones[0] = participantes[0]; 
    if (participantes.length >= 2) posiciones[tamañoBracket - 1] = participantes[1]; 
    if (participantes.length >= 3) posiciones[Math.floor(tamañoBracket / 2) - 1] = participantes[2]; 
    if (participantes.length >= 4) posiciones[Math.floor(tamañoBracket / 2)] = participantes[3]; 

    const restantes = participantes.slice(4);
    const posicionesLibres = posiciones
      .map((p, idx) => p === null ? idx : -1)
      .filter(idx => idx !== -1);

    for (const participante of restantes) {
      const mejorPosicion = this.encontrarMejorPosicion(
        participante,
        posiciones,
        posicionesLibres
      );
      posiciones[mejorPosicion] = participante;
      posicionesLibres.splice(posicionesLibres.indexOf(mejorPosicion), 1);
    }

    const posicionesBye = this.distribuirByes(posiciones, numByes);

    return {
      tamañoBracket,
      numParticipantes: participantes.length,
      numByes,
      posiciones: posiciones.map(p => p ? { judoka_id: p.id, nombre: p.nombre, apellido: p.apellido, club_id: p.club_id, ranking: p.puntos_ranking || 0 } : null),
      posicionesBye,
      rondas: Math.log2(tamañoBracket)
    };
  }
  private encontrarMejorPosicion(
    participante: Judoka,
    posiciones: (Judoka | null)[],
    posicionesLibres: number[]
  ): number {
    for (const pos of posicionesLibres) {
      const seccion = Math.floor(pos / 4);
      const inicioSeccion = seccion * 4;
      const finSeccion = inicioSeccion + 4;
      
      let tieneCompañero = false;
      for (let i = inicioSeccion; i < finSeccion && i < posiciones.length; i++) {
        if (posiciones[i]?.club_id === participante.club_id) {
          tieneCompañero = true;
          break;
        }
      }
      
      if (!tieneCompañero) return pos;
    }
    
    return posicionesLibres[0];
  }

  private distribuirByes(
    posiciones: (Judoka | null)[],
    numByes: number
  ): number[] {
    const posicionesBye: number[] = [];
    const posicionesLibres = posiciones
      .map((p, idx) => p === null ? idx : -1)
      .filter(idx => idx !== -1);

    for (let i = 0; i < numByes && i < posicionesLibres.length; i++) {
      posicionesBye.push(posicionesLibres[i]);
    }

    return posicionesBye;
  }

  private async crearCombatesIniciales(llaveId: string, estructura: any): Promise<void> {
    const combates: any[] = [];
    const posiciones = estructura.posiciones;
    const posicionesBye = estructura.posicionesBye || [];

    for (let i = 0; i < posiciones.length; i += 2) {
      const judoka1 = posiciones[i];
      const judoka2 = posiciones[i + 1];
      
      const esBye = posicionesBye.includes(i) || posicionesBye.includes(i + 1);

      combates.push({
        llave_id: llaveId,
        ronda: 1,
        posicion: Math.floor(i / 2) + 1,
        judoka1_id: judoka1?.judoka_id || null,
        judoka2_id: judoka2?.judoka_id || null,
        estado: esBye ? 'bye' : 'pendiente',
        ganador_id: esBye ? (judoka1?.judoka_id || judoka2?.judoka_id) : null
      });
    }

    const { error } = await supabase
      .from('combates')
      .insert(combates);

    if (error) throw error;
  }

  async obtenerLlaveCategoria(torneoCategoriaId: string): Promise<Llave | null> {
    const { data, error } = await supabase
      .from('llaves')
      .select('*')
      .eq('torneo_categoria_id', torneoCategoriaId)
      .maybeSingle(); 

    if (error) {
      console.error('Error obteniendo llave:', error);
      return null;
    }

    return data;
  }

  async obtenerCombatesLlave(llaveId: string): Promise<Combate[]> {
    const { data, error } = await supabase
      .from('combates')
      .select(`
        *,
        judoka1:judokas!combates_judoka1_id_fkey(id, nombre, apellido, club_id),
        judoka2:judokas!combates_judoka2_id_fkey(id, nombre, apellido, club_id),
        ganador:judokas!combates_ganador_id_fkey(id, nombre, apellido)
      `)
      .eq('llave_id', llaveId)
      .order('ronda', { ascending: true })
      .order('posicion', { ascending: true });

    if (error) throw error;

    return data || [];
  }

  async eliminarLlavesCategoria(torneoCategoriaId: string): Promise<boolean> {
    try {
      const { data: llave } = await supabase
        .from('llaves')
        .select('id')
        .eq('torneo_categoria_id', torneoCategoriaId)
        .single();

      if (!llave) return true;

      await supabase
        .from('combates')
        .delete()
        .eq('llave_id', llave.id);

      const { error } = await supabase
        .from('llaves')
        .delete()
        .eq('id', llave.id);

      if (error) throw error;

      return true;
    } catch (error) {
      console.error('Error eliminando llaves:', error);
      return false;
    }
  }

  async verificarParticipantesMinimos(torneoCategoriaId: string): Promise<boolean> {
  try {
    const participantes = await this.obtenerParticipantesAprobados(torneoCategoriaId);
    return participantes.length >= 2;
  } catch (error) {
    console.error('Error verificando participantes mínimos:', error);
    return false;
  }
}
}
