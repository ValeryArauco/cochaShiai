export type CategoriaEdad = 'infantil' | 'juvenil' | 'mayores';
export type Genero = 'femenino' | 'masculino';

export interface PesoCategoria {
  id: string;
  label: string;
  minKg: number;
  maxKg: number;
}

export interface SeleccionCategoria {
  categoriaEdad: CategoriaEdad;
  genero: Genero;
  pesoId: string;
  seleccionado: boolean;
}