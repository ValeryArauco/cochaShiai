import { Torneo } from '../entities/Torneo';

export interface ITorneoRepository {
  crear(torneo: Torneo): Promise<Torneo>;
  asignarCategorias(torneoId: string, categoriaIds: string[]): Promise<boolean>;
}