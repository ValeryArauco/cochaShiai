import { IInscripcionRepository } from "@/domain/interfaces/IInscripcionRepository";
import { Inscripcion } from "@/domain/entities/Inscripcion";
import { SupabaseInscripcionRepository } from "@/infrastructure/repositories/SupabaseInscripcionRepository";
import { Judoka } from "@/domain/entities/Judoka";

interface SolicitudInscripcion {
  judokaId: string;
  torneoCategoriaId: string;
}

export class InscripcionController {
  private inscripcionRepository: SupabaseInscripcionRepository;

  constructor() {
    this.inscripcionRepository = new SupabaseInscripcionRepository();
  }
  async inscribirJudokas(solicitudes: SolicitudInscripcion[]): Promise<Inscripcion[]> {
    if (solicitudes.length === 0) return [];

    const inscripcionesParaCrear = solicitudes.map(s => 
      new Inscripcion('', s.torneoCategoriaId, s.judokaId)
    );

    return await this.inscripcionRepository.crearInscripciones(inscripcionesParaCrear);
  }

  async inscribirJudoka(solicitud: SolicitudInscripcion): Promise<Inscripcion> {
    return await this.inscripcionRepository.crearInscripcion(
      new Inscripcion('', solicitud.torneoCategoriaId, solicitud.judokaId)
    );
  }
  async verificarInscripcion(judokaId: string, torneoId: string): Promise<boolean> {
    return await this.inscripcionRepository.verificarInscripcion(judokaId, torneoId);
  }

  async obtenerInscripcionesPendientesEntrenador(
    entrenadorId: string, 
    torneoId: string
  ): Promise<{inscripcionId: string, judoka: Judoka, estado: string}[]> {
    return await this.inscripcionRepository.obtenerInscripcionesPendientesEntrenador(entrenadorId, torneoId);
  }

  async aprobarInscripcionesPorEntrenador(inscripcionIds: string[]): Promise<void> {
    return await this.inscripcionRepository.aprobarInscripcionesPorEntrenador(inscripcionIds);
  }
  async obtenerInscripcionesPendientesAsociacion(torneoId: string): Promise<{inscripcionId: string, judoka: Judoka, estado: string}[]> {
    return await this.inscripcionRepository.obtenerInscripcionesPendientesAsociacion(torneoId);
  }

  async actualizarPesoOficial(inscripcionId: string, pesoOficial: number): Promise<void> {
    return await this.inscripcionRepository.actualizarPesoOficial(inscripcionId, pesoOficial);
  }

  async descalificarJudoka(inscripcionId: string): Promise<void> {
    return await this.inscripcionRepository.descalificarJudoka(inscripcionId);
  }

  async cambiarCategoriaJudoka(inscripcionId: string, nuevoTorneoCategoriaId: string): Promise<void> {
    return await this.inscripcionRepository.cambiarCategoriaJudoka(inscripcionId, nuevoTorneoCategoriaId);
  }

  async marcarComoPagado(inscripcionId: string): Promise<boolean> {
    return await this.inscripcionRepository.marcarComoPagado(inscripcionId);
  }

  async desmarcarPago(inscripcionId: string): Promise<boolean> {
    return await this.inscripcionRepository.desmarcarPago(inscripcionId);
  }
}
