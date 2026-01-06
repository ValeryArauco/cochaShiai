import { Torneo } from '@/domain/entities/Torneo';
import { ITorneoRepository } from '@/domain/interfaces/ITorneoRepository';
import { SupabaseTorneoRepository } from '@/infrastructure/repositories/SupabaseTorneoRepository';

export class TorneoController {
  private repository: ITorneoRepository;

  constructor() {
    this.repository = new SupabaseTorneoRepository();
  }
  async crearTorneo(datos: Omit<Torneo, 'id'>): Promise<Torneo | null> {
    try {
      const torneo = new Torneo(
        '', 
        datos.nombre,
        datos.fecha,
        datos.limite_inscripcion,
        datos.hora_limite_inscripcion,
        datos.lugar,
        datos.hora,
        datos.tatamis
      );
      return await this.repository.crear(torneo);
    } catch (error) {
      console.error('Error al crear torneo:', error);
      return null;
    }
  }
  async guardarCategoriasTorneo(torneoId: string, categoriaIds: string[]): Promise<boolean> {
    try {
      if (!categoriaIds.length) return false;
      return await this.repository.asignarCategorias(torneoId, categoriaIds);
    } catch (error) {
      console.error('Error en controller al guardar categorías:', error);
      return false;
    }
  }

  async obtenerTorneos(): Promise<Torneo[]> {
    return await this.repository.obtenerTorneos();
  }

  async obtenerTorneoPorId(id: string): Promise<Torneo | null> {
    return await this.repository.obtenerTorneoPorId(id);
  }

  async obtenerTorneoCategoriaId(torneoId: string, categoriaId: string): Promise<string | null> {
    return await this.repository.obtenerTorneoCategoriaId(torneoId, categoriaId);
  }
}