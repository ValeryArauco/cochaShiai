import { Inscripcion } from "../entities/Inscripcion";
import { Judoka } from "../entities/Judoka";

export interface IInscripcionRepository {
  crearInscripciones(inscripciones: Partial<Inscripcion>[]): Promise<Inscripcion[]>
  crearInscripcion(inscripcion: Partial<Inscripcion>): Promise<Inscripcion> 
  verificarInscripcion(judokaId: string, torneoId: string): Promise<boolean>
  obtenerInscripcionesPendientesEntrenador(entrenadorId: string, torneoId: string): Promise<{inscripcionId: string, judoka: Judoka, estado: string}[]>;
  aprobarInscripcionesPorEntrenador(inscripcionIds: string[]): Promise<void>;
  obtenerInscripcionesPendientesAsociacion(torneoId: string): Promise<{inscripcionId: string, judoka: Judoka, estado: string}[]>;
  actualizarPesoOficial(inscripcionId: string, pesoOficial: number): Promise<void>;
  descalificarJudoka(inscripcionId: string): Promise<void>;
  cambiarCategoriaJudoka(inscripcionId: string, nuevoTorneoCategoriaId: string): Promise<void>;
  marcarComoPagado(inscripcionId: string): Promise<boolean>;
  desmarcarPago(inscripcionId: string): Promise<boolean>;
}
