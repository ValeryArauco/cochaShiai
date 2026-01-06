export class Combate {
    constructor(
        public id: string,
        public llave_id: string,
        public ronda: number,
        public posicion: number,
        public judoka_1_id?: string,
        public judoka_2_id?: string,
        public ganador_id?: string,
        public puntos_judoka_1?: number,
        public puntos_judoka_2?: number,
        public estado?: 'pendiente' | 'en_curso' | 'finalizado' | 'bye',
        public tiempo_combate?: string,
        public tipo_victoria?: 'ippon' | 'wazari' | 'decision' | 'descalificacion' | 'wo',
        public created_at?: string
    ) {}
}
