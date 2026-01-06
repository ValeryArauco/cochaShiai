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
  Dialog,            
  DialogTitle,       
  DialogContent,     
  DialogActions,     
  List,              
  ListItem,          
  ListItemText,      
  Checkbox,          
  TextField,         
  InputAdornment,    
  Avatar,            
  FormControl,       
  InputLabel,        
  Select,            
  MenuItem,          
  Stack,              
  Tab,
  Tabs
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EventIcon from '@mui/icons-material/Event';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PersonAddIcon from '@mui/icons-material/PersonAdd'; 
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import SelectAllIcon from '@mui/icons-material/SelectAll';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { TorneoController } from '@/controllers/TorneoController';
import { JudokaController } from '@/controllers/JudokaController'; 
import { InscripcionController } from '@/controllers/InscripcionController';
import { Torneo } from '@/domain/entities/Torneo';
import { Categoria } from '@/domain/entities/Categoria';
import { Judoka } from '@/domain/entities/Judoka'; 
import { useAuth } from '@/views/context/AuthContext';
import { LlaveController } from '@/controllers/LlaveController';

const capitalizar = (texto: string) => {
  if (!texto) return '';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

interface TorneoConCategorias extends Torneo {
  categorias: Categoria[];
}

export default function DetalleTorneoPage() {
  const { usuario } = useAuth();
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [torneo, setTorneo] = useState<TorneoConCategorias | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [yaInscrito, setYaInscrito] = useState(false);
  const [verificandoInscripcion, setVerificandoInscripcion] = useState(false);
  
  
  const [modalAbierto, setModalAbierto] = useState(false);
  const [inscripcionesPendientes, setInscripcionesPendientes] = useState<{
    inscripcionId: string;
    judoka: Judoka;
    estado: string;
    aprobado: boolean;
  }[]>([]);
  const [cargandoJudokas, setCargandoJudokas] = useState(false);
  const [busquedaJudoka, setBusquedaJudoka] = useState('');
  const [filtroGenero, setFiltroGenero] = useState('todos');
  const [filtroCategoria, setFiltroCategoria] = useState('todos');
  
  
  const [modalJudokaAbierto, setModalJudokaAbierto] = useState(false);
  const [datosJudoka, setDatosJudoka] = useState({
    nombre: '',
    apellido: '',
    ci: '',
    genero: '',
    fecha_nacimiento: '',
    peso_actual: '',
    cinturon: '',
    club: '',
    tipo_sangre: '',
    contacto_nombre: '',
    contacto_telefono: ''
  });
  
  const [guardandoInscripcion, setGuardandoInscripcion] = useState(false);
  const [mensajeInscripcion, setMensajeInscripcion] = useState('');

  const [tabValue, setTabValue] = useState(0);

  const [participantes, setParticipantes] = useState<any[]>([]);
  const [cargandoParticipantes, setCargandoParticipantes] = useState(false);
  const [editandoPeso, setEditandoPeso] = useState<{[key: string]: string}>({});
  const [guardandoPeso, setGuardandoPeso] = useState<string | null>(null);
  const [categoriasDisponibles, setCategoriasDisponibles] = useState<Categoria[]>([]);

  const [llaves, setLlaves] = useState<{[key: string]: any}>({});
  const [generandoLlaves, setGenerandoLlaves] = useState(false);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>('');



  useEffect(() => {
    if (id) {
      cargarDetalleTorneo(id);
    }
  }, [id]);

  useEffect(() => {
    if (id && usuario?.id && usuario.rol === 'usuario') {
      verificarInscripcion();
    }
  }, [id, usuario]);

  useEffect(() => {
    if (modalAbierto && usuario && usuario.rol === 'entrenador' && inscripcionesPendientes.length === 0) {
      cargarMisJudokas();
    }
  
  }, [modalAbierto, usuario]);

  useEffect(() => {
    if (tabValue === 0 && torneo) {
      cargarParticipantes();
    }
  }, [tabValue, torneo?.id]); 




  const [cargandoLlaves, setCargandoLlaves] = useState(false);

  const cargarLlavesExistentes = async () => {
    if (!torneo?.categorias || cargandoLlaves) return;
    
    setCargandoLlaves(true);
    try {
      const llaveController = new LlaveController();
      const torneoController = new TorneoController();
      const nuevasLlaves: {[key: string]: any} = {};
      
      await Promise.all(
        torneo.categorias.map(async (categoria) => {
          try {
            const torneoCategoriaId = await torneoController.obtenerTorneoCategoriaId(id, categoria.id);
            if (torneoCategoriaId) {
              const llave = await llaveController.obtenerLlaveCategoria(torneoCategoriaId);
              if (llave) {
                nuevasLlaves[torneoCategoriaId] = llave;
              }
            }
          } catch (error) {
            console.error(`Error cargando llave para categoría ${categoria.id}:`, error);
          }
        })
      );
      
      setLlaves(nuevasLlaves);
    } catch (error) {
      console.error('Error cargando llaves:', error);
    } finally {
      setCargandoLlaves(false);
    }
  };

  const cargarDetalleTorneo = async (torneoId: string) => {
    setCargando(true);
    try {
      const controller = new TorneoController();
      const data = await controller.obtenerTorneoPorId(torneoId);
      
      if (data) {
        setTorneo(data as TorneoConCategorias);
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

  const cargarMisJudokas = async () => {
    if (!usuario?.id || !id) return;
    setCargandoJudokas(true);
    try {
      const inscripcionController = new InscripcionController();
      
      const data = await inscripcionController.obtenerInscripcionesPendientesEntrenador(usuario.id, id);
      setInscripcionesPendientes(data.map(item => ({
        ...item,
        aprobado: item.estado === 'pendiente_asociacion' 
      })));
    } catch (error) {
      console.error("Error cargando inscripciones pendientes:", error);
    } finally {
      setCargandoJudokas(false);
    }
  };

  const cargarParticipantes = async () => {
    if (!usuario?.id || !id || !torneo) return;
    setCargandoParticipantes(true);
    try {
      const inscripcionController = new InscripcionController();
      const data = await inscripcionController.obtenerInscripcionesPendientesAsociacion(torneo.id);
      setParticipantes(data);
      
      if (torneo?.categorias) {
        setCategoriasDisponibles(torneo.categorias);
      }
    } catch (error) {
      console.error("Error cargando participantes:", error);
    } finally {
      setCargandoParticipantes(false);
    }
  };
  
  const handleGenerarTodasLasLlaves = async () => {
    if (!torneo?.categorias || !id) return;
    
    if (!confirm('¿Deseas generar las llaves para todas las categorías con participantes? Esta acción eliminará las llaves existentes si las hay.')) {
      return;
    }

    setGenerandoLlaves(true);
    
    try {
      const llaveController = new LlaveController();
      const torneoController = new TorneoController();
      const nuevasLlaves: {[key: string]: any} = {};
      let categoriasGeneradas = 0;
      let categoriasIgnoradas = 0;
      
      for (const categoria of torneo.categorias) {
        try {
          const torneoCategoriaId = await torneoController.obtenerTorneoCategoriaId(id, categoria.id);
          
          if (!torneoCategoriaId) {
            categoriasIgnoradas++;
            continue;
          }
          const tieneParticipantes = await llaveController.verificarParticipantesMinimos(torneoCategoriaId);
          
          if (!tieneParticipantes) {
            console.log(`Categoría ${categoria.nombre} ignorada: menos de 2 participantes`);
            categoriasIgnoradas++;
            continue;
          }
          
          await llaveController.eliminarLlavesCategoria(torneoCategoriaId);
          
          const llave = await llaveController.generarLlavesCategoria(torneoCategoriaId);
          
          if (llave) {
            nuevasLlaves[torneoCategoriaId] = llave;
            categoriasGeneradas++;
          }
        } catch (error) {
          console.error(`Error en categoría ${categoria.nombre}:`, error);
          categoriasIgnoradas++;
        }
      }
      
      setLlaves(nuevasLlaves);

      await cargarLlavesExistentes();
      
      if (categoriasGeneradas > 0) {
        alert(`✓ Llaves generadas exitosamente para ${categoriasGeneradas} categoría(s).\n${categoriasIgnoradas > 0 ? `${categoriasIgnoradas} categoría(s) ignorada(s) por falta de participantes.` : ''}`);
      } else {
        alert('⚠ No se generaron llaves. Ninguna categoría tiene al menos 2 participantes aprobados y con pago confirmado.');
      }
      
    } catch (error: any) {
      console.error('Error generando llaves:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setGenerandoLlaves(false);
    }
  };

  const contarCategoriasConParticipantes = () => {
    return Object.keys(llaves).length;
  };

  const handleGenerarLlaves = async (torneoCategoriaId: string, categoriaNombre: string) => {
    if (!confirm(`¿Deseas generar las llaves para la categoría ${categoriaNombre}? Esta acción eliminará las llaves existentes si las hay.`)) {
      return;
    }

    setGenerandoLlaves(true);
    setCategoriaSeleccionada(torneoCategoriaId);
    
    try {
      const llaveController = new LlaveController();
      
      await llaveController.eliminarLlavesCategoria(torneoCategoriaId);
      
      const llave = await llaveController.generarLlavesCategoria(torneoCategoriaId);
      
      if (llave) {
        setLlaves(prev => ({
          ...prev,
          [torneoCategoriaId]: llave
        }));
        
        await cargarLlavesExistentes();
        alert(`✓ Llaves generadas exitosamente para ${categoriaNombre}`);
      }
    } catch (error: any) {
      console.error('Error generando llaves:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setGenerandoLlaves(false);
      setCategoriaSeleccionada('');
    }
  };


  const handleActualizarPeso = async (inscripcionId: string) => {
    const pesoOficial = parseFloat(editandoPeso[inscripcionId]);
    if (!pesoOficial || pesoOficial <= 0) {
      alert("Por favor ingresa un peso válido");
      return;
    }

    setGuardandoPeso(inscripcionId);
    try {
      const inscripcionController = new InscripcionController();
      await inscripcionController.actualizarPesoOficial(inscripcionId, pesoOficial);
      
      setParticipantes(prev => 
        prev.map(p => 
          p.id === inscripcionId 
            ? { ...p, peso_oficial: pesoOficial }
            : p
        )
      );
      setEditandoPeso(prev => {
        const newState = { ...prev };
        delete newState[inscripcionId];
        return newState;
      });
    } catch (error) {
      console.error("Error actualizando peso:", error);
      alert("Error al actualizar el peso");
    } finally {
      setGuardandoPeso(null);
    }
  };

  const handleDescalificar = async (inscripcionId: string) => {
    if (!confirm("¿Estás seguro de descalificar a este judoka?")) return;

    try {
      const inscripcionController = new InscripcionController();
      await inscripcionController.descalificarJudoka(inscripcionId);
      
      setParticipantes(prev => prev.filter(p => p.id !== inscripcionId));
      alert("Judoka descalificado correctamente");
    } catch (error) {
      console.error("Error descalificando judoka:", error);
      alert("Error al descalificar judoka");
    }
  };

  const handleCambiarCategoria = async (inscripcionId: string, nuevoTorneoCategoriaId: string) => {
    if (!nuevoTorneoCategoriaId) return;

    try {
      const inscripcionController = new InscripcionController();
      await inscripcionController.cambiarCategoriaJudoka(inscripcionId, nuevoTorneoCategoriaId);
      
      await cargarParticipantes();
      alert("Categoría cambiada correctamente");
    } catch (error) {
      console.error("Error cambiando categoría:", error);
      alert("Error al cambiar categoría");
    }
  };

  const handleTogglePago = async (inscripcionId: string, pagado: boolean) => {
    try {
      const inscripcionController = new InscripcionController();
      
      if (pagado) {
        await inscripcionController.marcarComoPagado(inscripcionId);
      } else {
        await inscripcionController.desmarcarPago(inscripcionId);
      }
      
      setParticipantes(prev => 
        prev.map(p => 
          p.id === inscripcionId 
            ? { ...p, pago: pagado, estado: pagado ? 'aceptada' : 'pendiente_asociacion' }
            : p
        )
      );
    } catch (error) {
      console.error("Error actualizando estado de pago:", error);
      alert("Error al actualizar el estado de pago");
    }
  };

  const verificarInscripcion = async () => {
    if (!usuario?.id || !id) return;
    
    setVerificandoInscripcion(true);
    try {
      const judokaController = new JudokaController();
      const inscripcionController = new InscripcionController();
      
      
      const miJudoka = await judokaController.obtenerJudokaPorPerfilId(usuario.id);
      
      if (!miJudoka) {
        setYaInscrito(false);
        setVerificandoInscripcion(false);
        return;
      }
      
      const estaInscrito = await inscripcionController.verificarInscripcion(miJudoka.id, id);
      setYaInscrito(estaInscrito);
      
    } catch (error) {
      console.error("Error verificando inscripción:", error);
      setYaInscrito(false);
    } finally {
      setVerificandoInscripcion(false);
    }
  };


  const categoriasAgrupadas = useMemo(() => {
    if (!torneo?.categorias || torneo.categorias.length === 0) return null;
    const grupos: Record<string, Record<string, Categoria[]>> = {};
    torneo.categorias.forEach((cat) => {
      if (!grupos[cat.edad]) grupos[cat.edad] = {};
      if (!grupos[cat.edad][cat.genero]) grupos[cat.edad][cat.genero] = [];
      grupos[cat.edad][cat.genero].push(cat);
    });
    
    return grupos;
  }, [torneo]);

  const handleToggleJudoka = (inscripcionId: string) => {
    setInscripcionesPendientes(prev => 
      prev.map(item => 
        item.inscripcionId === inscripcionId 
          ? { ...item, aprobado: !item.aprobado }
          : item
      )
    );
  };

  const handleGuardarInscripcion = async () => {
    if (inscripcionesPendientes.length === 0) return;
    
    setGuardandoInscripcion(true);
    setMensajeInscripcion('');
    
    try {
      const inscripcionController = new InscripcionController();
      
      const inscripcionesAprobadas = inscripcionesPendientes
        .filter(item => item.aprobado && item.estado === 'pendiente_entrenador')
        .map(item => item.inscripcionId);
      
      if (inscripcionesAprobadas.length === 0) {
        setMensajeInscripcion('⚠ No hay inscripciones seleccionadas para aprobar.');
        setGuardandoInscripcion(false);
        return;
      }
      
      await inscripcionController.aprobarInscripcionesPorEntrenador(inscripcionesAprobadas);
      
      setMensajeInscripcion(`✓ Se aprobaron ${inscripcionesAprobadas.length} inscripciones correctamente.`);
      
      setTimeout(() => {
        setModalAbierto(false);
        setBusquedaJudoka('');
        setFiltroGenero('todos');
        setFiltroCategoria('todos');
        setInscripcionesPendientes([]);
        setMensajeInscripcion('');
      }, 2500);
      
    } catch (error: any) {
      console.error('Error al aprobar inscripciones:', error);
      setMensajeInscripcion('✗ Error al aprobar las inscripciones.');
    } finally {
      setGuardandoInscripcion(false);
    }
  };

  const handleGuardarInscripcionIndividual = async () => {
    
    if (!usuario?.id) {
      setMensajeInscripcion('⚠ No se pudo identificar tu usuario. Por favor inicia sesión nuevamente.');
      return;
    }

    const camposRequeridos = ['nombre', 'apellido', 'ci', 'genero', 'fecha_nacimiento', 'peso_actual', 'cinturon', 'club', 'tipo_sangre', 'contacto_nombre', 'contacto_telefono'];
    const camposFaltantes = camposRequeridos.filter(campo => !datosJudoka[campo as keyof typeof datosJudoka]);
    
    if (camposFaltantes.length > 0) {
      setMensajeInscripcion('⚠ Por favor completa todos los campos requeridos.');
      return;
    }

    setGuardandoInscripcion(true);
    setMensajeInscripcion('');
    
    try {
      
      const inscripcionController = new InscripcionController();
      const judokaController = new JudokaController();
      const torneoController = new TorneoController();

      const fechaNac = new Date(datosJudoka.fecha_nacimiento);
      const hoy = new Date();
      let edad = hoy.getFullYear() - fechaNac.getFullYear();
      const mes = hoy.getMonth() - fechaNac.getMonth();
      if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNac.getDate())) {
        edad--;
      }
      
      let categoriaEdad = '';
      if (edad <= 14) categoriaEdad = 'infantil';
      else if (edad <= 17) categoriaEdad = 'juvenil';
      else categoriaEdad = 'mayores';
      
      
      const categoriasPosibles = torneo?.categorias.filter(cat => 
        cat.edad === categoriaEdad &&
        cat.genero === datosJudoka.genero
      ).sort((a, b) => a.peso_maximo - b.peso_maximo);
      
      const pesoActual = parseFloat(datosJudoka.peso_actual);
      const categoriaCompatible = categoriasPosibles?.find(cat => pesoActual <= cat.peso_maximo);
      const categoriaFinal = categoriaCompatible || categoriasPosibles?.[categoriasPosibles.length - 1];
      
      if (!categoriaFinal) {
        setMensajeInscripcion('⚠ No se encontró una categoría compatible para tu perfil.');
        setGuardandoInscripcion(false);
        return;
      }
      
      const miJudoka = await judokaController.obtenerJudokaPorPerfilId(usuario.id);
      
      if (!miJudoka) {
        setMensajeInscripcion('⚠ Debes completar tu perfil de judoka primero.');
        setGuardandoInscripcion(false);
        return;
      }
      
      const torneoCategoriaId = await torneoController.obtenerTorneoCategoriaId(id, categoriaFinal.id);

      if (!torneoCategoriaId) {
        setMensajeInscripcion('⚠ No se encontró una categoría compatible para tu perfil.');
        setGuardandoInscripcion(false);
        return;
      }

      const resultado = await inscripcionController.inscribirJudokas([{
        judokaId: miJudoka.id, 
        torneoCategoriaId: torneoCategoriaId
      }]);

      if (!resultado) {
        setMensajeInscripcion('⚠ Error al inscribir judoka.');
        setGuardandoInscripcion(false);
        return;
      }


      setMensajeInscripcion(`✓ Inscripción exitosa en categoría ${categoriaFinal.nombre}!`);
      
      const resultadoActualizacion = await judokaController.actualizarJudoka(miJudoka.id, {
        nombre: datosJudoka.nombre,            
        apellido: datosJudoka.apellido,
        genero: datosJudoka.genero,
        fecha_nacimiento: datosJudoka.fecha_nacimiento,
        cinturon: datosJudoka.cinturon,
        peso_habitual: parseFloat(datosJudoka.peso_actual), 
      });

      if (!resultadoActualizacion) {
        setMensajeInscripcion('⚠ Error al actualizar judoka.');
        setGuardandoInscripcion(false);
        return;
      }
      
      setTimeout(() => {
        setModalJudokaAbierto(false);
        setDatosJudoka({
          nombre: '',
          apellido: '',
          ci: '',
          genero: '',
          fecha_nacimiento: '',
          peso_actual: '',
          cinturon: '',
          club: '',
          tipo_sangre: '',
          contacto_nombre: '',
          contacto_telefono: ''
        });
        setMensajeInscripcion('');
      }, 2500);
      
    } catch (error) {
      console.error('Error al guardar inscripción individual:', error);
      setMensajeInscripcion('✗ Error al procesar la inscripción. Intenta nuevamente.');
    } finally {
      setGuardandoInscripcion(false);
    }
  };

  const judokasFiltrados = inscripcionesPendientes.filter(item => {
    const judoka = item.judoka;
    const nombreCompleto = `${judoka.nombre} ${judoka.apellido}`;
    const coincideNombre = nombreCompleto.toLowerCase().includes(busquedaJudoka.toLowerCase());
    const coincideGenero = filtroGenero === 'todos' || judoka.genero === filtroGenero;
    const coincideCategoria = filtroCategoria === 'todos' || judoka.categoriaEdad === filtroCategoria;
    
    return coincideNombre && coincideGenero && coincideCategoria;
  });

  const todosFiltradosSeleccionados = judokasFiltrados.length > 0 && judokasFiltrados.every(item => item.aprobado);
  
  const handleToggleSeleccionarTodos = () => {
    if (todosFiltradosSeleccionados) {
      setInscripcionesPendientes(prev =>
        prev.map(item => {
          const estaEnFiltrados = judokasFiltrados.some(f => f.inscripcionId === item.inscripcionId);
          return estaEnFiltrados ? { ...item, aprobado: false } : item;
        })
      );
    } else {
      setInscripcionesPendientes(prev =>
        prev.map(item => {
          const estaEnFiltrados = judokasFiltrados.some(f => f.inscripcionId === item.inscripcionId);
          return estaEnFiltrados ? { ...item, aprobado: true } : item;
        })
      );
    }
  };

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
  const esAdmin = usuario?.rol === 'admin';
  const esEntrenador = usuario?.rol === 'entrenador';
  const esUsuario = usuario?.rol === 'usuario';
  
  const handleAbrirModal = () => {
    if (esEntrenador) {
      setModalAbierto(true);
    } else if (esUsuario) {
      setModalJudokaAbierto(true);
    }
  };

  return (
    <Box sx={{ p: 4, maxWidth: 1200, margin: '0 auto' }}>
      
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button 
            startIcon={<ArrowBackIcon />} 
            onClick={() => router.back()}
            variant="outlined"
          >
            Atrás
          </Button>
          <Typography variant="h4" component="h1" >
            {torneo.nombre}
          </Typography>
        </Box>
        {!esAdmin && (
          <Button 
            variant="contained" 
            startIcon={<PersonAddIcon />}
            onClick={handleAbrirModal}
            sx={{ boxShadow: 3 }}
            disabled={esUsuario && (yaInscrito || verificandoInscripcion)}
          >
            {esEntrenador ? "Inscribir Judokas" : "Inscribirme al Torneo"}
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Detalles del Evento
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={2}>
              
               <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
                <EventIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Fecha del Torneo
                  </Typography>
                  <Typography variant="body1">
                    {new Date(torneo.fecha).toLocaleDateString()} - {torneo.hora}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
                <EventAvailableIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Cierre de Inscripción
                  </Typography>
                  <Typography variant="body1">
                    {new Date(torneo.limite_inscripcion).toLocaleDateString()} - {torneo.hora_limite_inscripcion}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <LocationOnIcon color="action" sx={{ mt: 0.5 }} />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Lugar
                  </Typography>
                  <Typography variant="body1">{torneo.lugar}</Typography>
                </Box>
              </Box>
              
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <ViewModuleIcon color="action" />
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Áreas de Combate
                  </Typography>
                  <Chip 
                    label={`${torneo.tatamis} Tatamis`} 
                    color="primary" 
                    variant="outlined" 
                    size="small" 
                  />
                </Box>
              </Box>
            </Stack>
          </Paper>
        </Grid>

        <Grid size={{xs:12, md: 8}}>
          <Paper sx={{ p: 3, minHeight: '100%' }}>

            <Tabs 
              value={tabValue} 
              onChange={(e, newValue) => setTabValue(newValue)}
              sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}
            >
              <Tab label="Participantes" />
              <Tab label="Categorías" />
              <Tab label="Llaves" />
              <Tab label="Combates" />
              <Tab label="Resultados" />
            </Tabs>

            {/* Contenido de Participantes */}
            {tabValue === 0 && (
              <Box>
                {cargandoParticipantes ? (
                  <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress />
                  </Box>
                ) : participantes.length === 0 ? (
                  <Box sx={{ p: 4, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                    <Typography color="text.secondary">
                      No hay judokas inscritos en este torneo aún.
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    {participantes.map((inscripcion) => {
                      const judoka = inscripcion.judokas;
                      const categoria = inscripcion.torneo_categoria?.categorias;
                      const pesoOficial = inscripcion.peso_oficial;
                      const pesoHabitual = judoka.peso_habitual;
                      const pesoMaximo = categoria?.peso_maximo;
                      const excedePeso = pesoOficial && pesoOficial > pesoMaximo;
                      const pagado = inscripcion.pago || false;
                      
                      const categoriasCompatibles = categoriasDisponibles.filter(cat => 
                        cat.genero === judoka.genero && 
                        cat.edad === categoria?.edad &&
                        cat.id !== categoria?.id
                      );

                      return (
                        <Paper 
                          key={inscripcion.id} 
                          elevation={1} 
                          sx={{ 
                            p: 2, 
                            mb: 2,
                            bgcolor: excedePeso ? '#fff3e0' : pagado ? '#e8f5e9' : 'background.paper',
                            border: excedePeso ? '2px solid #ff9800' : pagado ? '2px solid #4caf50' : '1px solid #e0e0e0'
                          }}
                        >
                          <Grid container spacing={2} alignItems="center">
                            {/* Información del Judoka */}
                            <Grid size={{ xs: 12, sm: 3 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Avatar sx={{ bgcolor: judoka.genero === 'femenino' ? 'secondary.light' : 'info.light' }}>
                                  {judoka.nombre.charAt(0)}
                                </Avatar>
                                <Box>
                                  <Typography variant="subtitle1" fontWeight="bold">
                                    {judoka.nombre} {judoka.apellido}
                                  </Typography>
                                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                                    <Chip 
                                      label={categoria?.nombre} 
                                      size="small" 
                                      color="primary" 
                                      variant="outlined" 
                                    />
                                    <Chip 
                                      label={capitalizar(judoka.cinturon)} 
                                      size="small" 
                                      variant="outlined" 
                                    />
                                    {pagado && (
                                      <Chip 
                                        label="Pagado" 
                                        size="small" 
                                        color="success"
                                        variant="filled"
                                      />
                                    )}
                                  </Box>
                                </Box>
                              </Box>
                            </Grid>

                            {/* Pesos */}
                            <Grid size={{ xs: 12, sm: 2 }}>
                              <Box>
                                <Typography variant="caption" color="text.secondary">
                                  Peso Habitual
                                </Typography>
                                <Typography variant="body1" fontWeight="medium">
                                  {pesoHabitual ? `${pesoHabitual} kg` : 'No registrado'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                  Peso Máximo: {pesoMaximo} kg
                                </Typography>
                              </Box>
                            </Grid>

                            {/* Peso Oficial */}
                            <Grid size={{ xs: 12, sm: 4 }}>
                              <Box>
                                <Typography variant="caption" color="text.secondary" gutterBottom>
                                  Peso Oficial
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                  {pesoOficial ? (
                                    <>
                                      <TextField
                                        size="small"
                                        type="number"
                                        value={editandoPeso[inscripcion.id] ?? pesoOficial}
                                        onChange={(e) => setEditandoPeso(prev => ({
                                          ...prev,
                                          [inscripcion.id]: e.target.value
                                        }))}
                                        InputProps={{
                                          endAdornment: <Typography variant="caption">kg</Typography>
                                        }}
                                        sx={{ width: 120 }}
                                        disabled={guardandoPeso === inscripcion.id}
                                      />
                                      {editandoPeso[inscripcion.id] && 
                                      editandoPeso[inscripcion.id] !== pesoOficial.toString() && (
                                        <Button
                                          size="small"
                                          variant="contained"
                                          onClick={() => handleActualizarPeso(inscripcion.id)}
                                          disabled={guardandoPeso === inscripcion.id}
                                        >
                                          {guardandoPeso === inscripcion.id ? 'Guardando...' : 'Guardar'}
                                        </Button>
                                      )}
                                    </>
                                  ) : (
                                    <>
                                      <TextField
                                        size="small"
                                        type="number"
                                        placeholder="Ingresar peso"
                                        value={editandoPeso[inscripcion.id] || ''}
                                        onChange={(e) => setEditandoPeso(prev => ({
                                          ...prev,
                                          [inscripcion.id]: e.target.value
                                        }))}
                                        InputProps={{
                                          endAdornment: <Typography variant="caption">kg</Typography>
                                        }}
                                        sx={{ width: 140 }}
                                        disabled={guardandoPeso === inscripcion.id}
                                      />
                                      <Button
                                        size="small"
                                        variant="contained"
                                        onClick={() => handleActualizarPeso(inscripcion.id)}
                                        disabled={!editandoPeso[inscripcion.id] || guardandoPeso === inscripcion.id}
                                      >
                                        {guardandoPeso === inscripcion.id ? 'Guardando...' : 'Guardar'}
                                      </Button>
                                    </>
                                  )}
                                </Box>

                                {/* Acciones si excede peso */}
                                {excedePeso && (
                                  <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                    <Chip 
                                      label="⚠ Excede peso máximo" 
                                      color="warning" 
                                      size="small"
                                      sx={{ fontWeight: 'bold' }}
                                    />
                                    <Button
                                      size="small"
                                      color="error"
                                      variant="outlined"
                                      onClick={() => handleDescalificar(inscripcion.id)}
                                    >
                                      Descalificar
                                    </Button>
                                    {categoriasCompatibles.length > 0 && (
                                      <FormControl size="small" sx={{ minWidth: 150 }}>
                                        <Select
                                          displayEmpty
                                          onChange={async (e) => {
                                            const nuevaCategoriaId = e.target.value;
                                            if (nuevaCategoriaId) {
                                              const torneoController = new TorneoController();
                                              const nuevoTorneoCategoriaId = await torneoController.obtenerTorneoCategoriaId(
                                                id, 
                                                nuevaCategoriaId
                                              );
                                              if (nuevoTorneoCategoriaId) {
                                                handleCambiarCategoria(inscripcion.id, nuevoTorneoCategoriaId);
                                              }
                                            }
                                          }}
                                          defaultValue=""
                                        >
                                          <MenuItem value="" disabled>
                                            Cambiar categoría
                                          </MenuItem>
                                          {categoriasCompatibles.map((cat) => (
                                            <MenuItem key={cat.id} value={cat.id}>
                                              {cat.nombre} (máx. {cat.peso_maximo} kg)
                                            </MenuItem>
                                          ))}
                                        </Select>
                                      </FormControl>
                                    )}
                                  </Box>
                                )}
                              </Box>
                            </Grid>

                            {/* Estado de Pago */}
                            <Grid size={{ xs: 12, sm: 3 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Checkbox
                                  checked={pagado}
                                  onChange={(e) => handleTogglePago(inscripcion.id, e.target.checked)}
                                  color="success"
                                />
                                <Box>
                                  <Typography variant="body2" fontWeight="medium">
                                    {pagado ? 'Pagado' : 'Pendiente de pago'}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    Estado: {inscripcion.estado === 'aceptada' ? 'Aceptada' : 'Pendiente'}
                                  </Typography>
                                </Box>
                              </Box>
                            </Grid>
                          </Grid>
                        </Paper>
                      );
                    })}
                  </Box>
                )}
              </Box>
            )}

            {/* Contenido de Categorías */}
            {tabValue === 1 && (
              <Box>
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
                                    <Grid size={{xs:12, md: 6}} key={genero}>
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
                                          {categoriasGenero.map((cat, index) => (
                                            <Chip 
                                              key={cat.id || `cat-${index}`} 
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
              </Box>
            )}

            {/* Contenido de Llaves */}
            {tabValue === 2 && (
              <Box>
                {!categoriasAgrupadas ? (
                  <Box sx={{ p: 4, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                    <Typography color="text.secondary">
                      No hay categorías registradas para este torneo.
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    {/* Header con botón de generar */}
                    <Paper elevation={2} sx={{ p: 3, mb: 3, bgcolor: 'primary.50' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                        <Box>
                          <Typography variant="h6" fontWeight="bold" gutterBottom>
                            Sistema de Llaves
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            El sistema generará automáticamente las llaves para todas las categorías con al menos 2 participantes aprobados.
                            Las categorías sin participantes serán ignoradas.
                          </Typography>
                          {Object.keys(llaves).length > 0 && (
                            <Typography variant="body2" color="success.main" sx={{ mt: 1, fontWeight: 'medium' }}>
                              ✓ {Object.keys(llaves).length} categoría(s) con llaves generadas
                            </Typography>
                          )}
                        </Box>
                        <Button
                          variant="contained"
                          size="large"
                          onClick={handleGenerarTodasLasLlaves}
                          disabled={generandoLlaves}
                          startIcon={generandoLlaves ? <CircularProgress size={20} color="inherit" /> : null}
                          sx={{ minWidth: 200 }}
                        >
                          {generandoLlaves 
                            ? 'Generando Llaves...' 
                            : Object.keys(llaves).length > 0 
                              ? 'Regenerar Llaves'
                              : 'Generar Llaves'}
                        </Button>

                        <Button
                            variant="outlined"
                            size="large"
                            onClick={cargarLlavesExistentes}
                            sx={{ minWidth: 200 }}
                          >
                            Actualizar Vista de Llaves
                          </Button>
                      </Box>
                    </Paper>

                    {/* Resumen de categorías con llaves */}
                    {Object.keys(llaves).length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                          Categorías con llaves generadas:
                        </Typography>
                        
                        {ordenEdades.map((edad) => {
                          const generos = categoriasAgrupadas[edad];
                          if (!generos) return null;
                          
                          return (
                            <Accordion key={edad} elevation={1} sx={{ mb: 2 }}>
                              <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                sx={{ bgcolor: 'action.hover' }}
                              >
                                <Typography variant="subtitle1" fontWeight="bold">
                                  {capitalizar(edad)}
                                </Typography>
                              </AccordionSummary>
                              <AccordionDetails>
                                <Grid container spacing={2}>
                                  {ordenGeneros.map((genero) => {
                                    const categoriasGenero = generos[genero];
                                    if (!categoriasGenero || categoriasGenero.length === 0) return null;
                                    
                                    return categoriasGenero.map(async (categoria) => {
                                      const torneoController = new TorneoController();
                                      const torneoCategoriaId = await torneoController.obtenerTorneoCategoriaId(id, categoria.id);
                                      const tieneUnaLlave = torneoCategoriaId && llaves[torneoCategoriaId];
                                      
                                      if (!tieneUnaLlave) return null;
                                      
                                      return (
                                        <Grid size={{ xs: 12, md: 6 }} key={categoria.id}>
                                          <Paper elevation={1} sx={{ p: 2, bgcolor: 'success.50', border: '1px solid', borderColor: 'success.200' }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                              <Box>
                                                <Typography variant="subtitle1" fontWeight="bold">
                                                  {categoria.nombre}
                                                </Typography>
                                                <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                                                  <Chip label={capitalizar(genero)} size="small" />
                                                  <Chip label={`Máx. ${categoria.peso_maximo} kg`} size="small" variant="outlined" />
                                                  <Chip 
                                                    label={`${llaves[torneoCategoriaId]?.num_participantes || 0} participantes`} 
                                                    size="small" 
                                                    color="primary"
                                                  />
                                                </Box>
                                              </Box>
                                              <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
                                            </Box>
                                          </Paper>
                                        </Grid>
                                      );
                                    });
                                  })}
                                </Grid>
                              </AccordionDetails>
                            </Accordion>
                          );
                        })}
                      </Box>
                    )}

                    {/* Mensaje si no hay llaves generadas */}
                    {Object.keys(llaves).length === 0 && (
                      <Paper sx={{ p: 4, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                        <Typography variant="h6" color="text.secondary" gutterBottom>
                          No hay llaves generadas aún
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Haz clic en "Generar Llaves" para crear automáticamente las llaves de todas las categorías con participantes.
                        </Typography>
                      </Paper>
                    )}
                  </Box>
                )}
              </Box>
            )}
            {/* Contenido de Combates */}
            {tabValue === 3 && (
              <Box sx={{ p: 4, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  Próximamente: Panel de combates.
                </Typography>
              </Box>
            )}

            {/* Contenido de Resultados */}
            {tabValue === 4 && (
              <Box sx={{ p: 4, bgcolor: '#f5f5f5', borderRadius: 2, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  Próximamente: Resultados del torneo.
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      <Dialog 
        open={modalAbierto} 
        onClose={() => setModalAbierto(false)}
        maxWidth="md"
        fullWidth
      >
         <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Aprobar Inscripciones de Judokas
            <Chip 
              label={`${inscripcionesPendientes.filter(i => i.aprobado).length} aprobados`} 
              color="primary" 
              size="small" 
              variant={inscripcionesPendientes.filter(i => i.aprobado).length > 0 ? "filled" : "outlined"}
            />
          </Box>
        </DialogTitle>
        
        <DialogContent dividers>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3, mt: 1 }}>
            
            <TextField 
              fullWidth 
              placeholder="Buscar por nombre..." 
              size="small"
              value={busquedaJudoka}
              onChange={(e) => setBusquedaJudoka(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 2 }}
            />

            <FormControl size="small" sx={{ minWidth: 140, flexGrow: 1 }}>
              <InputLabel id="filtro-genero-label">Género</InputLabel>
              <Select
                labelId="filtro-genero-label"
                value={filtroGenero}
                label="Género"
                onChange={(e) => setFiltroGenero(e.target.value)}
              >
                <MenuItem value="todos">Todos</MenuItem>
                <MenuItem value="femenino">Femenino</MenuItem>
                <MenuItem value="masculino">Masculino</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 140, flexGrow: 1 }}>
              <InputLabel id="filtro-categoria-label">Categoría</InputLabel>
              <Select
                labelId="filtro-categoria-label"
                value={filtroCategoria}
                label="Categoría"
                onChange={(e) => setFiltroCategoria(e.target.value)}
              >
                <MenuItem value="todos">Todas</MenuItem>
                <MenuItem value="infantil">Infantil</MenuItem>
                <MenuItem value="juvenil">Juvenil</MenuItem>
                <MenuItem value="mayores">Mayores</MenuItem>
              </Select>
            </FormControl>
          </Stack>
          
          <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FilterListIcon fontSize="small"/> 
              Mostrando {judokasFiltrados.length} atletas
            </Typography>
            <Button 
              size="small" 
              onClick={handleToggleSeleccionarTodos}
              disabled={judokasFiltrados.length === 0}
              startIcon={<SelectAllIcon />}
            >
              {todosFiltradosSeleccionados ? "Deseleccionar filtrados" : "Seleccionar filtrados"}
            </Button>
          </Box>
          
          <List sx={{ width: '100%', bgcolor: 'background.paper', border: '1px solid #eee', borderRadius: 1, maxHeight: 400, overflow: 'auto' }}>
            {cargandoJudokas ? (
              <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
                <CircularProgress size={30} />
              </Box>
            ) : judokasFiltrados.length > 0 ? (
              judokasFiltrados.map((item) => {
                const judoka = item.judoka;
                const labelId = `checkbox-list-label-${item.inscripcionId}`;
                const nombreCompleto = `${judoka.nombre} ${judoka.apellido}`;
                const yaAprobado = item.estado === 'pendiente_asociacion';
                
                return (
                  <ListItem
                    key={item.inscripcionId}
                    secondaryAction={
                      yaAprobado ? (
                        <Chip 
                          label="Aprobado" 
                          color="success" 
                          size="small" 
                          variant="outlined"
                        />
                      ) : (
                        <Checkbox
                          edge="end"
                          onChange={() => handleToggleJudoka(item.inscripcionId)}
                          checked={item.aprobado}
                          inputProps={{ 'aria-labelledby': labelId }}
                        />
                      )
                    }
                    disablePadding
                    sx={{ 
                      bgcolor: yaAprobado ? 'success.50' : item.aprobado ? 'action.selected' : 'inherit',
                      borderBottom: '1px solid #f0f0f0',
                      opacity: yaAprobado ? 0.7 : 1
                    }}
                  >
                    <Box 
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        width: '100%', 
                        p: 2, 
                        cursor: yaAprobado ? 'default' : 'pointer',
                        '&:hover': { bgcolor: yaAprobado ? 'success.50' : item.aprobado ? 'action.selected' : 'action.hover' }
                      }}
                      onClick={() => !yaAprobado && handleToggleJudoka(item.inscripcionId)}
                    >
                      <Avatar 
                        sx={{ 
                          mr: 2, 
                          bgcolor: judoka.genero === 'femenino' ? 'secondary.light' : 'info.light' 
                        }}
                      >
                        {nombreCompleto.charAt(0)}
                      </Avatar>
                      <ListItemText 
                        id={labelId} 
                        primary={
                          <Box component="span" sx={{ fontWeight: item.aprobado ? 'bold' : 'normal' }}>
                            {nombreCompleto}
                          </Box>
                        } 
                        secondary={
                          <Box component="div" sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5 }}>
                            <Chip label={capitalizar(judoka.cinturon)} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />
                            <Chip label={capitalizar(judoka.categoriaEdad)} size="small" color="default" sx={{ height: 20, fontSize: '0.7rem' }} />
                            <Typography variant="caption" color="text.secondary">
                               • {capitalizar(judoka.genero)}
                            </Typography>
                            {item.estado === 'pendiente_entrenador' && (
                              <Chip 
                                label="Pendiente" 
                                size="small" 
                                color="warning" 
                                sx={{ height: 20, fontSize: '0.7rem' }} 
                              />
                            )}
                          </Box>
                        }
                        secondaryTypographyProps={{ component: 'div' }} 
                      />
                    </Box>
                  </ListItem>
                );
              })
            ) : (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary" gutterBottom>
                  {inscripcionesPendientes.length === 0 ? "No hay inscripciones pendientes de aprobación." : "No se encontraron resultados con estos filtros."}
                </Typography>
                <Button 
                  size="small" 
                  onClick={() => {
                    setBusquedaJudoka('');
                    setFiltroGenero('todos');
                    setFiltroCategoria('todos');
                  }}
                >
                  Limpiar filtros
                </Button>
              </Box>
            )}
          </List>
        </DialogContent>

        <DialogActions sx={{ p: 2, flexDirection: 'column', gap: 1 }}>
          {mensajeInscripcion && (
            <Typography 
              variant="body2" 
              sx={{ 
                width: '100%',
                textAlign: 'center',
                color: mensajeInscripcion.includes('✓') ? 'success.main' : 'error.main',
                fontWeight: 'bold'
              }}
            >
              {mensajeInscripcion}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 1, width: '100%', justifyContent: 'flex-end' }}>
            <Button 
              onClick={() => setModalAbierto(false)} 
              color="inherit"
              disabled={guardandoInscripcion}
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleGuardarInscripcion} 
              variant="contained" 
              disabled={inscripcionesPendientes.filter(i => i.aprobado && i.estado === 'pendiente_entrenador').length === 0 || guardandoInscripcion}
              sx={{ position: 'relative' }}
            >
              {guardandoInscripcion ? (
                <>
                  <CircularProgress size={20} sx={{ mr: 1 }} />
                  Guardando...
                </>
              ) : (
                `Aprobar Inscripciones (${inscripcionesPendientes.filter(i => i.aprobado && i.estado === 'pendiente_entrenador').length})`
              )}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* MODAL PARA JUDOKA (USUARIO) - INSCRIPCIÓN INDIVIDUAL */}
      <Dialog 
        open={modalJudokaAbierto} 
        onClose={() => setModalJudokaAbierto(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Inscripción al Torneo
        </DialogTitle>
        
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Completa tus datos para inscribirte en el torneo.
          </Typography>
          
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Nombre"
              value={datosJudoka.nombre}
              onChange={(e) => setDatosJudoka({...datosJudoka, nombre: e.target.value})}
              required
            />
            
            <TextField
              fullWidth
              label="Apellido"
              value={datosJudoka.apellido}
              onChange={(e) => setDatosJudoka({...datosJudoka, apellido: e.target.value})}
              required
            />
            
            <TextField
              fullWidth
              label="Cédula de Identidad"
              value={datosJudoka.ci}
              onChange={(e) => setDatosJudoka({...datosJudoka, ci: e.target.value})}
              required
            />
            
            <FormControl fullWidth required>
              <InputLabel>Género</InputLabel>
              <Select
                value={datosJudoka.genero}
                label="Género"
                onChange={(e) => setDatosJudoka({...datosJudoka, genero: e.target.value})}
              >
                <MenuItem value="masculino">Masculino</MenuItem>
                <MenuItem value="femenino">Femenino</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Fecha de Nacimiento"
              type="date"
              value={datosJudoka.fecha_nacimiento}
              onChange={(e) => setDatosJudoka({...datosJudoka, fecha_nacimiento: e.target.value})}
              InputLabelProps={{ shrink: true }}
              required
            />
            
            <TextField
              fullWidth
              label="Peso Actual (kg)"
              type="number"
              value={datosJudoka.peso_actual}
              onChange={(e) => setDatosJudoka({...datosJudoka, peso_actual: e.target.value})}
              required
            />
            
            <FormControl fullWidth required>
              <InputLabel>Cinturón</InputLabel>
              <Select
                value={datosJudoka.cinturon}
                label="Cinturón"
                onChange={(e) => setDatosJudoka({...datosJudoka, cinturon: e.target.value})}
              >
                <MenuItem value="blanco">Blanco</MenuItem>
                <MenuItem value="amarillo">Amarillo</MenuItem>
                <MenuItem value="naranja">Naranja</MenuItem>
                <MenuItem value="verde">Verde</MenuItem>
                <MenuItem value="azul">Azul</MenuItem>
                <MenuItem value="marron">Marrón</MenuItem>
                <MenuItem value="negro">Negro</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Club"
              value={datosJudoka.club}
              onChange={(e) => setDatosJudoka({...datosJudoka, club: e.target.value})}
              required
            />
            
            <FormControl fullWidth required>
              <InputLabel>Tipo de Sangre</InputLabel>
              <Select
                value={datosJudoka.tipo_sangre}
                label="Tipo de Sangre"
                onChange={(e) => setDatosJudoka({...datosJudoka, tipo_sangre: e.target.value})}
              >
                <MenuItem value="A+">A+</MenuItem>
                <MenuItem value="A-">A-</MenuItem>
                <MenuItem value="B+">B+</MenuItem>
                <MenuItem value="B-">B-</MenuItem>
                <MenuItem value="AB+">AB+</MenuItem>
                <MenuItem value="AB-">AB-</MenuItem>
                <MenuItem value="O+">O+</MenuItem>
                <MenuItem value="O-">O-</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              label="Nombre del Contacto de Emergencia"
              value={datosJudoka.contacto_nombre}
              onChange={(e) => setDatosJudoka({...datosJudoka, contacto_nombre: e.target.value})}
              placeholder="Nombre completo"
              required
            />
            <TextField
              fullWidth
              label="Teléfono de Emergencia"
              value={datosJudoka.contacto_telefono}
              onChange={(e) => {
                const soloNumeros = e.target.value.replace(/[^0-9]/g, '');
                setDatosJudoka({ ...datosJudoka, contacto_telefono: soloNumeros });
              }}
              placeholder="Número de teléfono"
              type="tel"
              required
              inputProps={{
                inputMode: 'numeric',
                maxLength: 10 
              }}
            />
          </Stack>
        </DialogContent>
        
        <DialogActions sx={{ p: 2, flexDirection: 'column', gap: 1 }}>
          {mensajeInscripcion && (
            <Typography 
              variant="body2" 
              sx={{ 
                width: '100%',
                textAlign: 'center',
                color: mensajeInscripcion.includes('✓') ? 'success.main' : 'error.main',
                fontWeight: 'bold'
              }}
            >
              {mensajeInscripcion}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 1, width: '100%', justifyContent: 'flex-end' }}>
            <Button 
              onClick={() => setModalJudokaAbierto(false)} 
              color="inherit"
              disabled={guardandoInscripcion}
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleGuardarInscripcionIndividual}
              variant="contained"
              disabled={guardandoInscripcion}
            >
              {guardandoInscripcion ? 'Enviando...' : 'Confirmar Inscripción'}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </Box>
  );
}