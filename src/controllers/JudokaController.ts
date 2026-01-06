import { IJudokaRepository } from "@/domain/interfaces/IJudokaRepository";
import { Judoka } from "@/domain/entities/Judoka";
import { SupabaseJudokaRepository } from "@/infrastructure/repositories/SupabaseJudokaRepository";

export class JudokaController {
    private judokaRepository: IJudokaRepository;

    constructor() {
        this.judokaRepository = new SupabaseJudokaRepository();
    }
    async obtenerJudokaPorPerfilId(perfilId: string): Promise<Judoka | null> {
        return this.judokaRepository.obtenerJudokaPorPerfilId(perfilId);
    }
    async actualizarJudoka(judokaId: string, datos: any): Promise<boolean> {
        return this.judokaRepository.actualizarJudoka(judokaId, datos);
    }
}