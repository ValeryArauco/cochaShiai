'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Box, 
  Typography, 
  CircularProgress, 
  Button, 
  Paper, 
  Divider,
  Grid,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { TorneoController } from '@/controllers/TorneoController';
import { Torneo } from '@/domain/entities/Torneo';
import { Categoria } from '@/domain/entities/Categoria';

const capitalizar = (texto: string) => {
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

export default function DetalleTorneoPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [torneo, setTorneo] = useState<Torneo | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      cargarDetalleTorneo(id);
    }
  }, [id]);

  const cargarDetalleTorneo = async (torneoId: string) => {
    setCargando(true);
    try {
      const controller = new TorneoController();
      const data = await controller.obtenerTorneoPorId(torneoId);
      
      if (data) {
        setTorneo(data);
      } else {
        setError('Torneo no encontrado');
      }
    } catch (err) {
      console.error(err);
      setError('Error al cargar el torneo');
    } finally {
      setCargando(false);
    }
  };

  const categoriasAgrupadas = useMemo(() => {
    if (!torneo?.categorias || torneo.categorias.length === 0) return null;

    const grupos: Record<string, Record<string, Categoria[]>> = {};

    torneo.categorias.forEach((cat) => {
      if (!grupos[cat.edad]) {
        grupos[cat.edad] = {};
      }
      if (!grupos[cat.edad][cat.genero]) {
        grupos[cat.edad][cat.genero] = [];
      }
      grupos[cat.edad][cat.genero].push(cat);
    });
    
    return grupos;
  }, [torneo]);

  if (cargando) {
    return (
      <Box sx={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !torneo) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h5" color="error" gutterBottom>{error}</Typography>
        <Button startIcon={<ArrowBackIcon />} onClick={() => router.back()}>
          Volver
        </Button>
      </Box>
    );
  }

  const ordenEdades = ['infantil', 'juvenil', 'mayores'];
  const ordenGeneros = ['femenino', 'masculino'];

  return (
    <Box sx={{ p: 4, maxWidth: 1200, margin: '0 auto' }}>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => router.back()}
          variant="outlined"
        >
          Atrás
        </Button>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          {torneo.nombre}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{xs:12, md:4}}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>Detalles del Evento</Typography>
            <Divider sx={{ mb: 2 }} />
            
            <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
              <CalendarTodayIcon color="action" />
              <Box>
                <Typography variant="body2" color="text.secondary">Fecha</Typography>
                <Typography variant="body1">
                  {new Date(torneo.fecha).toLocaleDateString()} - {torneo.hora}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
              <LocationOnIcon color="action" />
              <Box>
                <Typography variant="body2" color="text.secondary">Lugar</Typography>
                <Typography variant="body1">{torneo.lugar}</Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" color="text.secondary">Tatamis</Typography>
              <Chip label={`${torneo.tatamis} Tatamis`} color="primary" variant="outlined" />
            </Box>
          </Paper>
        </Grid>

        <Grid size={{xs:12, md:8}}>
          <Paper sx={{ p: 3, minHeight: '100%' }}>
            <Typography variant="h6" gutterBottom>Categorías Habilitadas</Typography>
            <Divider sx={{ mb: 3 }} />
            
            {!categoriasAgrupadas ? (
              <Box sx={{ p: 4, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  No hay categorías registradas para este torneo.
                </Typography>
              </Box>
            ) : (
              <Box>
                {ordenEdades.map((edad) => {
                  const generos = categoriasAgrupadas[edad];
                  if (!generos) return null;

                  return (
                    <Accordion key={edad} defaultExpanded elevation={1} sx={{ mb: 2 }}>
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        sx={{ bgcolor: 'action.hover' }}
                      >
                        <Typography variant="subtitle1" fontWeight="bold">
                          {capitalizar(edad)}
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails sx={{ p: 0 }}>
                        <Box sx={{ width: '100%', p: 2, boxSizing: 'border-box' }}>
                          <Grid container spacing={2}>
                            {ordenGeneros.map((genero) => {
                              const categoriasGenero = generos[genero];
                              if (!categoriasGenero || categoriasGenero.length === 0) return null;

                              return (
                                <Grid size={{xs:12, md:6}} key={genero}>
                                  <Paper 
                                    elevation={0} 
                                    sx={{ 
                                      p: 2, 
                                      bgcolor: 'background.default',
                                      height: '100%', 
                                      display: 'flex',       
                                      flexDirection: 'column' 
                                    }}
                                  >
                                    <Box sx={{ 
                                      mb: 2,
                                      pb: 1,
                                      borderBottom: '1px solid',
                                      borderColor: 'divider'
                                    }}>
                                      <Typography variant="subtitle1" fontWeight="bold">
                                        {capitalizar(genero)}
                                      </Typography>
                                    </Box>

                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                      {categoriasGenero.map((cat) => (
                                        <Chip 
                                          key={cat.id} 
                                          label={cat.nombre} 
                                          size="medium"
                                          variant="filled" 
                                        />
                                      ))}
                                    </Box>
                                  </Paper>
                                </Grid>
                              );
                            })}
                          </Grid>
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
              </Box>
            )}

            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" gutterBottom>Panel de Combates</Typography>
              <Box sx={{ p: 3, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                 <Typography color="text.secondary">
                  Próximamente: Llaves y gestión de combates.
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}