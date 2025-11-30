'use client';

import { useState, useEffect } from 'react';
import MenuIcon from '@mui/icons-material/Menu';
import {
  Box,
  Container,
  Typography,
  Button,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  IconButton,
  Avatar,
  Grid,
  CircularProgress,
  Paper,
  Fab,
  
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Sidebar from '@/views/components/Sidebar';
import TorneoCard from '@/views/components/TorneoCard';
import DialogoCrearTorneo from '@/views/components/DialogoCrearTorneo';
import { TorneoController } from '@/controllers/TorneoController';
import { Torneo } from '@/lib/supabase';

export default function Home() {
  const [menuActual, setMenuActual] = useState('torneos');
  const [tabActual, setTabActual] = useState(0);
  const [torneos, setTorneos] = useState<Torneo[]>([]);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarTorneos();
  }, []);

  const cargarTorneos = async () => {
    setCargando(true);
    const data = await TorneoController.obtenerTorneos();
    setTorneos(data);
    setCargando(false);
  };

  const manejarCrearTorneo = async (nuevoTorneo: Omit<Torneo, 'id' | 'created_at'>) => {
    
    cargarTorneos();
  };

  const filtrarTorneos = () => {
    const estados = ['futuro', 'en_progreso', 'pasado'];
    const estadoActual = estados[tabActual];
    return torneos.filter((t) => t.estado === estadoActual);
  };

  const [open, setOpen] = useState(true);

  const toggleDrawer = () => {
    setOpen(!open);
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <Sidebar 
        menuActual={menuActual} 
        onMenuClick={setMenuActual} 
        open={open}
        onDrawerClose={toggleDrawer}
      />
      
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <AppBar position="static" color="default" elevation={0} sx={{ mb: 3, width: '80vw' }}>
          <Toolbar>
            
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              {menuActual === 'torneos' ? 'Torneos' : 'Inicio'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              
              <Avatar>U</Avatar>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            Torneos
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gestiona todos los torneos de judo
          </Typography>
        </Box>

        <Paper sx={{ mb: 3, p: 2 }}>
          <Tabs 
            value={tabActual} 
            onChange={(e, v) => setTabActual(v)}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="Próximos" />
            <Tab label="En Curso" />
            <Tab label="Finalizados" />
          </Tabs>
        </Paper>

        {cargando ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : filtrarTorneos().length === 0 ? (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h6" color="text.secondary">
              No hay torneos en esta categoría
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {filtrarTorneos().map((torneo) => (
              <Grid size={{ xs: 12, md: 6, lg:4 }} key={torneo.id}>
                <TorneoCard torneo={torneo} />
              </Grid>
            ))}
          </Grid>
        )}
        <Fab variant="extended" color="primary" onClick={() => setDialogoAbierto(true)} sx={{ position: 'fixed', bottom: 24, right: 24 }}>
          <AddIcon sx={{ mr: 1 }} />
          CREAR TORNEO
        </Fab>
      </Box>

      <DialogoCrearTorneo
        abierto={dialogoAbierto}
        onCerrar={() => setDialogoAbierto(false)}
      />

      
    </Box>
  );
}