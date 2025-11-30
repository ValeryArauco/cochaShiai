'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  CircularProgress
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
// Asegúrate de que las rutas de importación sean correctas según tu estructura
import { Categoria } from '@/domain/entities/Categoria';
import { CategoriaController } from '@/controllers/CategoriaController'; // Ajusta la ruta si es necesario

type CategoriaEdad = 'infantil' | 'juvenil' | 'mayores';
type Genero = 'femenino' | 'masculino';


interface SeleccionCategoria {
  categoriaEdad: CategoriaEdad;
  genero: Genero;
  pesoId: string;
  seleccionado: boolean;
  nombre?: string; // Opcional, para referencia visual
}

interface SelectorCategoriasProps {
  selecciones: SeleccionCategoria[];
  onSeleccionesChange: (selecciones: SeleccionCategoria[]) => void;
}

export default function SelectorCategorias({ 
  selecciones, 
  onSeleccionesChange 
}: SelectorCategoriasProps) {
  // Estado para almacenar todas las categorías traídas de la DB
  const [categoriasDisponibles, setCategoriasDisponibles] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);

  // Instancia estable del controlador
  const categoriaController = useMemo(() => new CategoriaController(), []);

  const categorias: CategoriaEdad[] = ['infantil', 'juvenil', 'mayores'];
  const generos: Genero[] = ['femenino', 'masculino'];

  // Cargar datos al montar el componente
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        const promesas = [];

        // Generamos todas las combinaciones posibles para pedir los datos
        // Nota: Podríamos optimizar el backend para pedir todo de una, 
        // pero respetamos la firma `obtenerCategorias(edad, genero)`
        for (const edad of categorias) {
          for (const genero of generos) {
            promesas.push(categoriaController.obtenerCategorias(edad, genero));
          }
        }

        const resultados = await Promise.all(promesas);
        // Aplanamos el array de arrays en una sola lista
        const todasLasCategorias = resultados.flat();
        
        setCategoriasDisponibles(todasLasCategorias);
      } catch (error) {
        console.error("Error cargando categorías", error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoriaController]);

  // --- Helpers de UI ---

  const obtenerEtiquetaCategoria = (categoria: CategoriaEdad) => {
    switch (categoria) {
      case 'infantil': return 'Infantil';
      case 'juvenil': return 'Juvenil';
      case 'mayores': return 'Mayores';
      default: return categoria;
    }
  };

  const obtenerEtiquetaGenero = (genero: Genero) => {
    return genero === 'femenino' ? 'Femenino' : 'Masculino';
  };

  // --- Lógica de Verificación de Selección ---

  // Obtener las categorías disponibles filtradas por edad y género
  const getCategoriasPorGrupo = (categoria: CategoriaEdad, genero: Genero) => {
    return categoriasDisponibles.filter(c => c.edad === categoria && c.genero === genero);
  };

  const estaPesoSeleccionado = (pesoId: string) => {
    return selecciones.find(s => s.pesoId === pesoId)?.seleccionado ?? false;
  };

  const estaGeneroSeleccionado = (categoria: CategoriaEdad, genero: Genero) => {
    const itemsDelGrupo = getCategoriasPorGrupo(categoria, genero);
    if (itemsDelGrupo.length === 0) return false;

    // Verificamos si todos los items disponibles en la DB para este grupo están seleccionados
    return itemsDelGrupo.every(item => estaPesoSeleccionado(item.id));
  };

  const estaCategoriaTodaSeleccionada = (categoria: CategoriaEdad) => {
    // Filtramos todo lo de esta edad (ambos géneros)
    const itemsDeEdad = categoriasDisponibles.filter(c => c.edad === categoria);
    if (itemsDeEdad.length === 0) return false;

    return itemsDeEdad.every(item => estaPesoSeleccionado(item.id));
  };

  // --- Lógica de Toggle (Actualización de estado) ---

  const togglePeso = (categoriaObj: Categoria) => {
    const existe = selecciones.find(s => s.pesoId === categoriaObj.id);
    let nuevasSelecciones = [...selecciones];

    if (existe) {
      // Si ya existe en el array de selecciones, invertimos su estado
      nuevasSelecciones = selecciones.map(s => 
        s.pesoId === categoriaObj.id ? { ...s, seleccionado: !s.seleccionado } : s
      );
    } else {
      // Si no existe (primera vez que se toca), lo agregamos como true
      nuevasSelecciones.push({
        categoriaEdad: categoriaObj.edad as CategoriaEdad,
        genero: categoriaObj.genero as Genero,
        pesoId: categoriaObj.id,
        seleccionado: true,
        nombre: categoriaObj.nombre
      });
    }
    
    onSeleccionesChange(nuevasSelecciones);
  };

  const toggleGenero = (categoria: CategoriaEdad, genero: Genero) => {
    const itemsDelGrupo = getCategoriasPorGrupo(categoria, genero);
    const debeSeleccionar = !estaGeneroSeleccionado(categoria, genero);

    // Creamos un mapa de los IDs que vamos a afectar
    const idsAfectados = new Set(itemsDelGrupo.map(c => c.id));
    
    // Filtramos las selecciones que NO son de este grupo para mantenerlas
    const otrasSelecciones = selecciones.filter(s => !idsAfectados.has(s.pesoId));

    // Generamos las nuevas selecciones para este grupo
    const nuevasDelGrupo: SeleccionCategoria[] = itemsDelGrupo.map(c => ({
      categoriaEdad: c.edad as CategoriaEdad,
      genero: c.genero as Genero,
      pesoId: c.id,
      seleccionado: debeSeleccionar,
      nombre: c.nombre
    }));

    onSeleccionesChange([...otrasSelecciones, ...nuevasDelGrupo]);
  };

  const toggleCategoria = (categoria: CategoriaEdad) => {
    const itemsDeEdad = categoriasDisponibles.filter(c => c.edad === categoria);
    const debeSeleccionar = !estaCategoriaTodaSeleccionada(categoria);
    
    const idsAfectados = new Set(itemsDeEdad.map(c => c.id));
    const otrasSelecciones = selecciones.filter(s => !idsAfectados.has(s.pesoId));

    const nuevasDeEdad: SeleccionCategoria[] = itemsDeEdad.map(c => ({
      categoriaEdad: c.edad as CategoriaEdad,
      genero: c.genero as Genero, // Casting seguro si DB retorna valores correctos
      pesoId: c.id,
      seleccionado: debeSeleccionar,
      nombre: c.nombre
    }));

    onSeleccionesChange([...otrasSelecciones, ...nuevasDeEdad]);
  };

  const contarSelecciones = () => {
    return selecciones.filter(s => s.seleccionado).length;
  };

  if (cargando) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Selecciona las categorías del torneo
        </Typography>
        <Chip 
          label={`${contarSelecciones()} categorías seleccionadas`}
          color={contarSelecciones() > 0 ? 'primary' : 'default'}
        />
      </Box>

      {categorias.map((categoria) => (
        <Accordion key={categoria} defaultExpanded={categoria === 'infantil'}>
          <AccordionSummary 
  expandIcon={<ExpandMoreIcon />}
  sx={{ 
    bgcolor: 'action.hover',
    '&:hover': { bgcolor: 'action.selected' }
  }}
>
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', pr: 2 }}>
    <Typography variant="h6">
      {obtenerEtiquetaCategoria(categoria)}
    </Typography>
    
    {/* CORRECCIÓN AQUÍ: Agrega component="div" */}
    <Button
      component="div" 
      variant={estaCategoriaTodaSeleccionada(categoria) ? 'contained' : 'outlined'}
      size="small"
      onClick={(e) => {
        // Detenemos la propagación para que no se abra/cierre el acordeón al hacer click aquí
        e.stopPropagation();
        toggleCategoria(categoria);
      }}
      // También es bueno detener la propagación del foco para evitar comportamientos raros
      onFocus={(event) => event.stopPropagation()}
    >
      {estaCategoriaTodaSeleccionada(categoria) 
        ? 'Deseleccionar todo' 
        : 'Seleccionar todo'}
    </Button>
  </Box>
</AccordionSummary>
          
          <AccordionDetails>
            <Grid container spacing={3} >
              {generos.map((genero) => (
                <Grid  key={genero} >
                  <Paper elevation={0} sx={{ p: 2, bgcolor: 'background.default'}}>
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      mb: 2,
                      pb: 1,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      width:'470px'
                    }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {obtenerEtiquetaGenero(genero)}
                      </Typography>
                      <Button
                        variant={estaGeneroSeleccionado(categoria, genero) ? 'contained' : 'text'}
                        size="small"
                        color="secondary"
                        onClick={() => toggleGenero(categoria, genero)}
                      >
                        {estaGeneroSeleccionado(categoria, genero) 
                          ? 'Deseleccionar' 
                          : 'Seleccionar todos'}
                      </Button>
                    </Box>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {/* Aquí iteramos sobre los datos reales filtrados */}
                      {getCategoriasPorGrupo(categoria, genero).map((cat) => (
                        <Chip
                          key={cat.id}
                          label={cat.nombre} // Mostramos solo el nombre como se pidió
                          onClick={() => togglePeso(cat)}
                          color={estaPesoSeleccionado(cat.id) ? 'primary' : 'default'}
                          variant={estaPesoSeleccionado(cat.id) ? 'filled' : 'outlined'}
                          sx={{ 
                            cursor: 'pointer',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              transition: 'transform 0.2s'
                            }
                          }}
                        />
                      ))}
                      {getCategoriasPorGrupo(categoria, genero).length === 0 && (
                        <Typography variant="caption" color="text.disabled">
                          No hay categorías disponibles
                        </Typography>
                      )}
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
}