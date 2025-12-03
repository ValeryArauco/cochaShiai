'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  AppBar,
  Toolbar,
  Avatar,
  Grid,
  CircularProgress,
  Paper,
  Fab,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { startOfDay, isSameDay, isBefore, parseISO } from 'date-fns';

import Sidebar from '@/views/components/Sidebar';
import TorneoCard from '@/views/components/TorneoCard';
import DialogoCrearTorneo from '@/views/components/DialogoCrearTorneo';
import { TorneoController } from '@/controllers/TorneoController'; 
import { Torneo } from '@/domain/entities/Torneo';

export default function Home() {
  const [menuActual, setMenuActual] = useState('torneos');
  const [tabActual, setTabActual] = useState(0); 
  const [torneos, setTorneos] = useState<Torneo[]>([]);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  
  const [open, setOpen] = useState(true);
  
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

    if (isSameDay(fechaT, hoy)) {
      return 'en_progreso';
    } else if (isBefore(fechaT, hoy)) {
      return 'pasado';
    } else {
      return 'futuro';
    }
  };

  const filtrarTorneos = () => {
    if (tabActual === 3) return torneos;

    const estadosMap = ['futuro', 'en_progreso', 'pasado'];
    const estadoDeseado = estadosMap[tabActual];

    return torneos.filter((t) => {
      const estadoCalculado = calcularEstado(t.fecha);
      return estadoCalculado === estadoDeseado;
    });
  };

  const toggleDrawer = () => {
    setOpen(!open);
  };

  return (
    <Box sx={{ display: 'flex', width: '100vw', overflow: 'hidden' }}>
    </Box>
  );
}