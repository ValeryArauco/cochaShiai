import { Torneo } from '../entities/Torneo';

export interface ITorneoRepository {
  crear(torneo: Torneo): Promise<Torneo>;
  asignarCategorias(torneoId: string, categoriaIds: string[]): Promise<boolean>;
  obtenerTorneos(): Promise<Torneo[]>;
  obtenerTorneoPorId(id: string): Promise<Torneo | null>;
}