import { ILlaveRepository } from "@/domain/interfaces/ILlaveRepository";
import { Llave } from "@/domain/entities/Llave";
import { Combate } from "@/domain/entities/Combate";
import { SupabaseLlaveRepository } from "@/infrastructure/repositories/SupabaseLlaveRepository";

export class LlaveController {
  private llaveRepository: ILlaveRepository;

  constructor() {
    this.llaveRepository = new SupabaseLlaveRepository();
  }

  async generarLlavesCategoria(torneoCategoriaId: string): Promise<Llave | null> {
    return this.llaveRepository.generarLlavesCategoria(torneoCategoriaId);
  }

  async obtenerLlaveCategoria(torneoCategoriaId: string): Promise<Llave | null> {
    return this.llaveRepository.obtenerLlaveCategoria(torneoCategoriaId);
  }

  async obtenerCombatesLlave(llaveId: string): Promise<Combate[]> {
    return this.llaveRepository.obtenerCombatesLlave(llaveId);
  }

  async eliminarLlavesCategoria(torneoCategoriaId: string): Promise<boolean> {
    return this.llaveRepository.eliminarLlavesCategoria(torneoCategoriaId);
  }
  async verificarParticipantesMinimos(torneoCategoriaId: string): Promise<boolean> {
    return this.llaveRepository.verificarParticipantesMinimos(torneoCategoriaId);
  }
}