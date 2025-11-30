import { Categoria } from '@/domain/entities/Categoria';
import { ICategoriaRepository } from '@/domain/interfaces/ICategoriaRepository';
import { SupabaseCategoriaRepository } from '@/infrastructure/repositories/SupabaseCategoriaRepository';

export class CategoriaController {
  private repository: ICategoriaRepository;

  constructor() {
    this.repository = new SupabaseCategoriaRepository();
  }

  async obtenerCategorias(edad:string, genero:string): Promise<Categoria[]> {
    try {
      return await this.repository.obtenerPorEdadGenero(edad, genero);
    } catch (error) {
      console.error('Error al obtener categorias:', error);
      return [];
    }
  }
}
