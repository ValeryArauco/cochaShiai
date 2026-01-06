'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Grid,
  CircularProgress,
  Paper,
  Fab,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { startOfDay, isSameDay, isBefore, parseISO } from 'date-fns';

import { useAuth } from '@/views/context/AuthContext';

import TorneoCard from '@/views/components/TorneoCard';
import DialogoCrearTorneo from '@/views/components/DialogoCrearTorneo';
import { TorneoController } from '@/controllers/TorneoController';
import { Torneo } from '@/domain/entities/Torneo';

export default function Home() {
  const { usuario } = useAuth();

  const [tabActual, setTabActual] = useState(0); 
  const [torneos, setTorneos] = useState<Torneo[]>([]);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  
  const torneoController = new TorneoController();

  useEffect(() => {
    cargarTorneos();
  }, []);

  const cargarTorneos = async () => {
    setCargando(true);
    try {
      const data = await torneoController.obtenerTorneos();
      setTorneos(data);
    } catch (error) {
      console.error("Error cargando torneos:", error);
    } finally {
      setCargando(false);
    }
  };

  const normalizarFecha = (fecha: string | Date) => {
    const fechaObj = typeof fecha === 'string' ? parseISO(fecha) : fecha;
    return startOfDay(fechaObj);
  };

  const calcularEstado = (fechaTorneo: Date | string) => {
    const hoy = startOfDay(new Date());
    const fechaT = normalizarFecha(fechaTorneo);

    if (isSameDay(fechaT, hoy)) return 'en_progreso';
    else if (isBefore(fechaT, hoy)) return 'pasado';
    else return 'futuro';
  };

  const filtrarTorneos = () => {
    if (tabActual === 3) return torneos;
    const estadosMap = ['futuro', 'en_progreso', 'pasado'];
    const estadoDeseado = estadosMap[tabActual];
    return torneos.filter((t) => calcularEstado(t.fecha) === estadoDeseado);
  };

  const puedeCrearTorneo = usuario?.rol === 'admin';

  return (
    <Box sx={{ p: 4, maxWidth: 1200, margin: '0 auto' }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h4"  component="h1"  gutterBottom>
            Torneos
          </Typography>
        </Box>

        <Paper sx={{ mb: 3, p: 0 }}>
          <Tabs 
            value={tabActual} 
            onChange={(e, v) => setTabActual(v)}
            indicatorColor="primary"
            textColor="primary"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Próximos" />
            <Tab label="En progreso" />
            <Tab label="Finalizados" />
            <Tab label="Todos" /> 
          </Tabs>
        </Paper>

        {cargando ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : filtrarTorneos().length === 0 ? (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h6" color="text.secondary">
              No hay torneos en esta sección
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filtrarTorneos().map((torneo) => (
              <Grid size={{ xs: 12, md: 6, lg: 4, xl: 4 }} key={torneo.id}>
                <TorneoCard 
                  torneo={{
                    ...torneo,
                    estado: calcularEstado(torneo.fecha)
                  }} 
                />
              </Grid>
            ))}
          </Grid>
        )}
        
        {puedeCrearTorneo && (
          <>
            <Fab 
              variant="extended" 
              color="primary" 
              onClick={() => setDialogoAbierto(true)} 
              sx={{ position: 'fixed', bottom: 24, right: 24 }}
            >
              <AddIcon sx={{ mr: 1 }} />
              CREAR TORNEO
            </Fab>

            <DialogoCrearTorneo
              abierto={dialogoAbierto}
              onCerrar={() => setDialogoAbierto(false)}
              onTorneoCreado={cargarTorneos}
            />
          </>
        )}
    </Box>
  );
}