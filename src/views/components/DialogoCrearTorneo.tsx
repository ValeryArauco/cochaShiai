'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Stepper,
  Step,
  StepLabel,
  Snackbar,
  Alert,
  CircularProgress
} from '@mui/material';

import { Torneo } from '@/domain/entities/Torneo'; 
import { TorneoController } from '@/controllers/TorneoController'; 
import SelectorCategorias from './SelectorCategorias';


interface SeleccionCategoria {
  categoriaEdad: 'infantil' | 'juvenil' | 'mayores';
  genero: 'femenino' | 'masculino';
  pesoId: string;
  seleccionado: boolean;
  nombre?: string;
}

type TorneoFormData = {
  nombre: string;
  fecha: string;
  limite_inscripcion: string;
  lugar: string;
  hora: string;
  tatamis: number;
};

interface DialogoCrearTorneoProps {
  abierto: boolean;
  onCerrar: () => void;
  onTorneoCreado?: () => void; 
}

export default function DialogoCrearTorneo({ 
  abierto, 
  onCerrar, 
  onTorneoCreado 
}: DialogoCrearTorneoProps) {
  const [pasoActual, setPasoActual] = useState(0);
  const [creando, setCreando] = useState(false); 
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  const torneoController = new TorneoController();

  const [formulario, setFormulario] = useState<TorneoFormData>({
    nombre: '',
    fecha: '',
    limite_inscripcion: '',
    lugar: '',
    hora: '',
    tatamis: 1
  });
  

  const [selecciones, setSelecciones] = useState<SeleccionCategoria[]>([]);
  
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const pasos = ['Información del Torneo', 'Categorías y Pesos'];

  const handleCloseSnackbar = () => setOpenSnackbar(false);

  const manejarCambio = (campo: keyof TorneoFormData, valor: any) => {
    setFormulario({ ...formulario, [campo]: valor });
  };

  const manejarSiguiente = () => {
    if (pasoActual === 0) {
      if (!formulario.nombre || !formulario.fecha || !formulario.lugar || !formulario.hora) {
        setMensajeError('Por favor completa todos los campos obligatorios');
        setOpenSnackbar(true);
        return;
      }
    }
    setPasoActual(pasoActual + 1);
  };

  const manejarAtras = () => {
    setPasoActual(pasoActual - 1);
  };

  const manejarEnvio = async () => {
    const categoriasSeleccionadas = selecciones.filter(s => s.seleccionado);
    
    if (categoriasSeleccionadas.length === 0) {
      setMensajeError('Debes seleccionar al menos una categoría');
      setOpenSnackbar(true);
      return;
    }

    setCreando(true);

    try {
      const datosTorneo = {
        nombre: formulario.nombre,
        fecha: new Date(formulario.fecha),
        limite_inscripcion: new Date(formulario.limite_inscripcion),
        lugar: formulario.lugar,
        hora: formulario.hora,
        tatamis: formulario.tatamis
      } as unknown as Omit<Torneo, 'id'>; 

      
      const nuevoTorneo = await torneoController.crearTorneo(datosTorneo);

      if (nuevoTorneo) {
        const idsCategorias = categoriasSeleccionadas.map(c => c.pesoId);
        const categoriasGuardadas = await torneoController.guardarCategoriasTorneo(
          nuevoTorneo.id, 
          idsCategorias
        );

        if (!categoriasGuardadas) {
          console.warn("El torneo se creó, pero falló al guardar las categorías.");
        }

        setMensajeError(null);
        setOpenSnackbar(true);
        
        limpiarFormulario();
        
        if (onTorneoCreado) onTorneoCreado();
        setTimeout(() => {
          onCerrar();
        }, 1500);
      } else {
        throw new Error("No se pudo crear el torneo");
      }

    } catch (error) {
      console.error(error);
      setMensajeError('Error al crear el torneo. Inténtalo de nuevo.');
      setOpenSnackbar(true);
    } finally {
      setCreando(false);
    }
  };

  const limpiarFormulario = () => {
    setFormulario({
      nombre: '',
      fecha: '',
      limite_inscripcion: '',
      lugar: '',
      hora: '',
      tatamis: 1,
    });
    setSelecciones([]);
    setPasoActual(0);
  };

  const manejarCerrar = () => {
    if (!creando) {
      limpiarFormulario();
      onCerrar();
    }
  };

  return (
    <>
      <Dialog 
        open={abierto} 
        onClose={manejarCerrar} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: { minHeight: '600px' }
        }}
      >
        <DialogTitle>
          Crear Nuevo Torneo
          <Stepper activeStep={pasoActual} sx={{ mt: 2 }}>
            {pasos.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </DialogTitle>

        <DialogContent>
          {pasoActual === 0 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, mt: 3 }}>
              <TextField
                label="Nombre del Torneo"
                fullWidth
                value={formulario.nombre}
                onChange={(e) => manejarCambio('nombre', e.target.value)}
                required
              />
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Fecha del torneo"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={formulario.fecha}
                  onChange={(e) => {
                    manejarCambio('fecha', e.target.value);
                    if (formulario.limite_inscripcion > e.target.value) {
                      manejarCambio('limite_inscripcion', e.target.value);
                    }
                  }}
                  required
                  inputProps={{ 
                    min: new Date().toISOString().split('T')[0]
                  }}
                />
                <TextField
                  label="Fecha límite de inscripción"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={formulario.limite_inscripcion}
                  onChange={(e) => manejarCambio('limite_inscripcion', e.target.value)}
                  required
                  inputProps={{ 
                    max: formulario.fecha || undefined,
                    min: new Date().toISOString().split('T')[0]
                  }}
                />
              </Box>
              
              <TextField
                label="Lugar"
                fullWidth
                value={formulario.lugar}
                onChange={(e) => manejarCambio('lugar', e.target.value)}
                required
              />
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Hora de Inicio"
                  type="time"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={formulario.hora}
                  onChange={(e) => manejarCambio('hora', e.target.value)}
                  required
                />
                
                <TextField
                  label="Número de Tatamis"
                  type="number"
                  fullWidth
                  value={formulario.tatamis}
                  onChange={(e) => manejarCambio('tatamis', parseInt(e.target.value) || 1)}
                  inputProps={{ min: 1 }}
                  required
                />
              </Box>
            </Box>
          )}

          {pasoActual === 1 && (
            <SelectorCategorias
              selecciones={selecciones}
              onSeleccionesChange={setSelecciones}
            />
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          {pasoActual <= 0 && (
            <Button onClick={manejarCerrar} disabled={creando}>
              Cancelar
            </Button>
          )}
          
          
          {pasoActual > 0 && (
            <Button onClick={manejarAtras} disabled={creando}>
              Atrás
            </Button>
          )}
          
          {pasoActual < pasos.length - 1 ? (
            <Button 
              variant="contained"
              onClick={manejarSiguiente}
              disabled={!formulario.nombre || !formulario.fecha || !formulario.lugar || !formulario.hora}
            >
              Siguiente
            </Button>
          ) : (
            <Button 
              variant="contained"
              onClick={manejarEnvio}
              disabled={creando || selecciones.filter(s => s.seleccionado).length === 0}
              startIcon={creando ? <CircularProgress size={20} color="inherit"/> : null}
            >
              {creando ? 'Creando...' : 'Crear Torneo'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <Snackbar
        open={openSnackbar}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={mensajeError ? "error" : "success"} 
          sx={{ width: '100%' }}
        >
          {mensajeError || "Torneo creado exitosamente!"}
        </Alert>
      </Snackbar>
    </>
  );
}