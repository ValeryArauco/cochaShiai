import { Judoka } from "../entities/Judoka";

export interface IJudokaRepository {
    obtenerJudokaPorPerfilId(perfilId: string): Promise<Judoka | null>;
    actualizarJudoka(judokaId: string, datos: any): Promise<boolean>;
}