export class Inscripcion {
  constructor(
    public id: string,
    public torneo_categoria_id: string,
    public judoka_id: string,
    public peso_oficial?: number,
    public created_at?: Date
  ) {}
}
