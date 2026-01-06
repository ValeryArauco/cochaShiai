import { Combate } from "../entities/Combate";
import { Llave } from "../entities/Llave";

export interface ILlaveRepository {
    generarLlavesCategoria(torneoCategoriaId: string): Promise<Llave | null>;
    obtenerLlaveCategoria(torneoCategoriaId: string): Promise<Llave | null>;
    obtenerCombatesLlave(llaveId: string): Promise<Combate[]>;
    eliminarLlavesCategoria(torneoCategoriaId: string): Promise<boolean>;
    verificarParticipantesMinimos(torneoCategoriaId: string): Promise<boolean>;
}