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
import { Categoria } from '@/domain/entities/Categoria';
import { CategoriaController } from '@/controllers/CategoriaController';

type CategoriaEdad = 'infantil' | 'juvenil' | 'mayores';
type Genero = 'femenino' | 'masculino';

interface SeleccionCategoria {
  categoriaEdad: CategoriaEdad;
  genero: Genero;
  pesoId: string;
  seleccionado: boolean;
  nombre?: string;
}

interface SelectorCategoriasProps {
  selecciones: SeleccionCategoria[];
  onSeleccionesChange: (selecciones: SeleccionCategoria[]) => void;
}

export default function SelectorCategorias({ 
  selecciones, 
  onSeleccionesChange 
}: SelectorCategoriasProps) {
  const [categoriasDisponibles, setCategoriasDisponibles] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);

  const categoriaController = useMemo(() => new CategoriaController(), []);

  const categorias: CategoriaEdad[] = ['infantil', 'juvenil', 'mayores'];
  const generos: Genero[] = ['femenino', 'masculino'];

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        const promesas = [];

        for (const edad of categorias) {
          for (const genero of generos) {
            promesas.push(categoriaController.obtenerCategorias(edad, genero));
          }
        }

        const resultados = await Promise.all(promesas);
        const todasLasCategorias = resultados.flat();
        
        setCategoriasDisponibles(todasLasCategorias);
      } catch (error) {
        console.error("Error cargando categorías", error);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, [categoriaController]);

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

  const getCategoriasPorGrupo = (categoria: CategoriaEdad, genero: Genero) => {
    return categoriasDisponibles.filter(c => c.edad === categoria && c.genero === genero);
  };

  const estaPesoSeleccionado = (pesoId: string) => {
    return selecciones.find(s => s.pesoId === pesoId)?.seleccionado ?? false;
  };

  const estaGeneroSeleccionado = (categoria: CategoriaEdad, genero: Genero) => {
    const itemsDelGrupo = getCategoriasPorGrupo(categoria, genero);
    if (itemsDelGrupo.length === 0) return false;

    return itemsDelGrupo.every(item => estaPesoSeleccionado(item.id));
  };

  const estaCategoriaTodaSeleccionada = (categoria: CategoriaEdad) => {
    const itemsDeEdad = categoriasDisponibles.filter(c => c.edad === categoria);
    if (itemsDeEdad.length === 0) return false;

    return itemsDeEdad.every(item => estaPesoSeleccionado(item.id));
  };

  const togglePeso = (categoriaObj: Categoria) => {
    const existe = selecciones.find(s => s.pesoId === categoriaObj.id);
    let nuevasSelecciones = [...selecciones];

    if (existe) {
      nuevasSelecciones = selecciones.map(s => 
        s.pesoId === categoriaObj.id ? { ...s, seleccionado: !s.seleccionado } : s
      );
    } else {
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

    const idsAfectados = new Set(itemsDelGrupo.map(c => c.id));
    const otrasSelecciones = selecciones.filter(s => !idsAfectados.has(s.pesoId));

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
      genero: c.genero as Genero,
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
              <Button
                component="div" 
                variant={estaCategoriaTodaSeleccionada(categoria) ? 'contained' : 'outlined'}
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCategoria(categoria);
                }}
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
                      {getCategoriasPorGrupo(categoria, genero).map((cat) => (
                        <Chip
                          key={cat.id}
                          label={cat.nombre}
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