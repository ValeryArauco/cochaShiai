import { IUsuarioRepository } from "@/domain/interfaces/IUsuarioRepository";
import { SupabaseUsuarioRepository } from "@/infrastructure/repositories/SupabaseUsuarioRepository";
import { Usuario } from "@/domain/entities/Usuario";

export class UsuarioController {
  private repository: IUsuarioRepository;

  constructor(repo?: IUsuarioRepository) {
    this.repository = repo || new SupabaseUsuarioRepository();
  }

  async iniciarSesion(email: string, password: string): Promise<Usuario> {
    return await this.repository.iniciarSesion(email, password);
  }

  async obtenerUsuario(): Promise<Usuario | null> {
    return await this.repository.obtenerUsuario();
  }

  async cerrarSesion(): Promise<void> {
    return await this.repository.cerrarSesion();
  }
}