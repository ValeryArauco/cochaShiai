import { Categoria } from "./Categoria";

export class Torneo {
  constructor(
    public id: string,
    public nombre: string,
    public fecha: Date,
    public limite_inscripcion: Date,
    public lugar: string,
    public hora: string,
    public tatamis: number,
    public categorias?: Categoria[],
    public estado?: string
  ) {}
}