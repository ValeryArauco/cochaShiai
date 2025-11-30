import { Categoria } from '../entities/Categoria';

export interface ICategoriaRepository {
  obtenerPorEdadGenero(edad: string, genero: string): Promise<Categoria[]>;
}