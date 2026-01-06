export class Llave {
    constructor(
        public id: string,
        public torneo_categoria_id: string,
        public estructura: any,
        public num_participantes: number,
        public tipo_bracket: 'single_elimination' | 'double_elimination',
        public created_at?: string
    ) {}
}

