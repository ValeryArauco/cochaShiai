export class Categoria {
  constructor(
    public id: string,
    public nombre: string,
    public genero: 'femenino' | 'masculino' | 'mixto',
    public edad: 'infantil' | 'juvenil' | 'mayores',
    public peso_maximo: number,
    
  ) {}
}