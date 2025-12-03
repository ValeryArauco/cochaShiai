import { Usuario } from "../entities/Usuario";


export interface IUsuarioRepository {
  iniciarSesion(email: string, password: string): Promise<Usuario>;
  obtenerUsuario(): Promise<Usuario | null>;
  cerrarSesion(): Promise<void>;
}