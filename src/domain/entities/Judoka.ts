export class Judoka {
  constructor(
    public id: string,
    public club_id: string,
    public nombre: string,
    public apellido: string,
    public fecha_nacimiento: Date,
    public genero: string,
    public cinturon: string,
    public peso_habitual: number,
    public puntos_ranking: number = 0,
    public activo: boolean = true,
    public created_at?: Date
  ) {}

  get nombreCompleto(): string {
    return `${this.nombre} ${this.apellido}`;
  }

  get edad(): number {
    const hoy = new Date();
    let edad = hoy.getFullYear() - this.fecha_nacimiento.getFullYear();
    const mes = hoy.getMonth() - this.fecha_nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < this.fecha_nacimiento.getDate())) {
      edad--;
    }
    return edad;
  }
  get categoriaEdad(): string {
    if(this.edad < 14)
        return 'infantil'
    else if(this.edad<18)
        return 'juvenil'
    else
        return 'mayores'
  }
}
