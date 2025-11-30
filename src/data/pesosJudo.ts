import { CategoriaEdad, Genero, PesoCategoria, SeleccionCategoria } from '@/types/categoria';

export const pesosPorCategoria: Record<CategoriaEdad, Record<Genero, PesoCategoria[]>> = {
  infantil: {
    femenino: [
      { id: 'inf_f_menos32', label: '-32 kg', minKg: 0, maxKg: 32 },
      { id: 'inf_f_menos36', label: '-36 kg', minKg: 32, maxKg: 36 },
      { id: 'inf_f_menos40', label: '-40 kg', minKg: 36, maxKg: 40 },
      { id: 'inf_f_menos44', label: '-44 kg', minKg: 40, maxKg: 44 },
      { id: 'inf_f_menos48', label: '-48 kg', minKg: 44, maxKg: 48 },
      { id: 'inf_f_mas48', label: '+48 kg', minKg: 48, maxKg: 999 },
    ],
    masculino: [
      { id: 'inf_m_menos34', label: '-34 kg', minKg: 0, maxKg: 34 },
      { id: 'inf_m_menos38', label: '-38 kg', minKg: 34, maxKg: 38 },
      { id: 'inf_m_menos42', label: '-42 kg', minKg: 38, maxKg: 42 },
      { id: 'inf_m_menos46', label: '-46 kg', minKg: 42, maxKg: 46 },
      { id: 'inf_m_menos50', label: '-50 kg', minKg: 46, maxKg: 50 },
      { id: 'inf_m_mas50', label: '+50 kg', minKg: 50, maxKg: 999 },
    ],
  },
  juvenil: {
    femenino: [
      { id: 'juv_f_menos44', label: '-44 kg', minKg: 0, maxKg: 44 },
      { id: 'juv_f_menos48', label: '-48 kg', minKg: 44, maxKg: 48 },
      { id: 'juv_f_menos52', label: '-52 kg', minKg: 48, maxKg: 52 },
      { id: 'juv_f_menos57', label: '-57 kg', minKg: 52, maxKg: 57 },
      { id: 'juv_f_menos63', label: '-63 kg', minKg: 57, maxKg: 63 },
      { id: 'juv_f_menos70', label: '-70 kg', minKg: 63, maxKg: 70 },
      { id: 'juv_f_mas70', label: '+70 kg', minKg: 70, maxKg: 999 },
    ],
    masculino: [
      { id: 'juv_m_menos50', label: '-50 kg', minKg: 0, maxKg: 50 },
      { id: 'juv_m_menos55', label: '-55 kg', minKg: 50, maxKg: 55 },
      { id: 'juv_m_menos60', label: '-60 kg', minKg: 55, maxKg: 60 },
      { id: 'juv_m_menos66', label: '-66 kg', minKg: 60, maxKg: 66 },
      { id: 'juv_m_menos73', label: '-73 kg', minKg: 66, maxKg: 73 },
      { id: 'juv_m_menos81', label: '-81 kg', minKg: 73, maxKg: 81 },
      { id: 'juv_m_menos90', label: '-90 kg', minKg: 81, maxKg: 90 },
      { id: 'juv_m_mas90', label: '+90 kg', minKg: 90, maxKg: 999 },
    ],
  },
  mayores: {
    femenino: [
      { id: 'may_f_menos48', label: '-48 kg', minKg: 0, maxKg: 48 },
      { id: 'may_f_menos52', label: '-52 kg', minKg: 48, maxKg: 52 },
      { id: 'may_f_menos57', label: '-57 kg', minKg: 52, maxKg: 57 },
      { id: 'may_f_menos63', label: '-63 kg', minKg: 57, maxKg: 63 },
      { id: 'may_f_menos70', label: '-70 kg', minKg: 63, maxKg: 70 },
      { id: 'may_f_menos78', label: '-78 kg', minKg: 70, maxKg: 78 },
      { id: 'may_f_mas78', label: '+78 kg', minKg: 78, maxKg: 999 },
    ],
    masculino: [
      { id: 'may_m_menos60', label: '-60 kg', minKg: 0, maxKg: 60 },
      { id: 'may_m_menos66', label: '-66 kg', minKg: 60, maxKg: 66 },
      { id: 'may_m_menos73', label: '-73 kg', minKg: 66, maxKg: 73 },
      { id: 'may_m_menos81', label: '-81 kg', minKg: 73, maxKg: 81 },
      { id: 'may_m_menos90', label: '-90 kg', minKg: 81, maxKg: 90 },
      { id: 'may_m_menos100', label: '-100 kg', minKg: 90, maxKg: 100 },
      { id: 'may_m_mas100', label: '+100 kg', minKg: 100, maxKg: 999 },
    ],
  },
};

// Función helper para generar todas las selecciones
export const generarSeleccionesIniciales = (): SeleccionCategoria[] => {
  const selecciones: SeleccionCategoria[] = [];
  
  Object.entries(pesosPorCategoria).forEach(([categoria, generos]) => {
    Object.entries(generos).forEach(([genero, pesos]) => {
      pesos.forEach(peso => {
        selecciones.push({
          categoriaEdad: categoria as CategoriaEdad,
          genero: genero as Genero,
          pesoId: peso.id,
          seleccionado: false
        });
      });
    });
  });
  
  return selecciones;
};