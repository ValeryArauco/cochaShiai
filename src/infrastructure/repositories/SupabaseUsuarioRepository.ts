import { IUsuarioRepository } from "@/domain/interfaces/IUsuarioRepository";
import { Usuario, Rol } from "@/domain/entities/Usuario";
import { supabase } from "@/lib/supabase";

export class SupabaseUsuarioRepository implements IUsuarioRepository {
  
  async iniciarSesion(email: string, password: string): Promise<Usuario> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error("No user found");

    return this._obtenerUsuarioConRol(data.user.id, data.user.email!);
  }

  async obtenerUsuario(): Promise<Usuario | null> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return null;
    return this._obtenerUsuarioConRol(session.user.id, session.user.email!);
  }

  async cerrarSesion(): Promise<void> {
    await supabase.auth.signOut();
  }

  private async _obtenerUsuarioConRol(userId: string, email: string): Promise<Usuario> {
    const { data: perfil } = await supabase
      .from('perfiles')
      .select('rol')
      .eq('id', userId)
      .single();
    
    return {
      id: userId,
      email: email,
      rol: (perfil?.rol as Rol) || 'usuario'
    };
  }
}