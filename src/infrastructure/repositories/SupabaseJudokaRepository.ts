import { supabase } from "@/lib/supabase";
import { Judoka } from "@/domain/entities/Judoka";
import { IJudokaRepository } from "@/domain/interfaces/IJudokaRepository";

export class SupabaseJudokaRepository implements IJudokaRepository {
    
    async obtenerJudokaPorPerfilId(perfilId: string): Promise<Judoka | null> {
        const { data, error } = await supabase
            .from('judokas')
            .select('*')
            .eq('perfil_id', perfilId)
            .single();
            
        if (error) return null;
        return data;
    }

    async actualizarJudoka(judokaId: string, datos: any): Promise<boolean> {
        try {
            const { error } = await supabase
            .from('judokas')
            .update({
                nombre: datos.nombre,
                apellido: datos.apellido,
                ci: datos.ci,
                genero: datos.genero,
                fecha_nacimiento: datos.fecha_nacimiento,
                peso_habitual: datos.peso_habitual,
                cinturon: datos.cinturon,
                club_id: datos.club_id,
                tipo_sangre: datos.tipo_sangre,
                contacto_emergencia: datos.contacto_emergencia,
                activo: datos.activo
            })
            .eq('id', judokaId);
            
            if (error) {
            console.error('Error actualizando judoka:', error);
            return false;
            }
            
            return true;
        } catch (error) {
            console.error('Error en actualizarJudoka:', error);
            return false;
        }
    }
}