export type Rol = 'admin' | 'entrenador' | 'usuario';

export class Usuario {
    constructor(
        public id: string,
        public email: string,
        public rol: Rol
    ){}
}