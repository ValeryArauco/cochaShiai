'use client';

import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { UsuarioController } from '@/controllers/UsuarioController';
import { Usuario } from '@/domain/entities/Usuario';

interface AuthContextType {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isEntrenador: boolean;
  loading: boolean;
  login: (e: string, p: string) => Promise<string>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const usuarioController = useMemo(() => new UsuarioController(), []);

  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [rol, setRol] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const initSession = async () => {
    try {
      const usuarioActual = await usuarioController.obtenerUsuario();
      setUsuario(usuarioActual);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initSession();
  }, [usuarioController]);

  const manejarLogin = async (email: string, pass: string) => {
     const Usuario = await usuarioController.iniciarSesion(email, pass);
     setUsuario(Usuario);
     return Usuario.rol;
  };

  const manejarLogout = async () => {
    await usuarioController.cerrarSesion();
    setUsuario(null);
  };

  const value = {
    usuario,
    isAuthenticated: !!usuario,
    isAdmin: usuario?.rol === 'admin',
    isEntrenador: usuario?.rol === 'entrenador',
    loading,
    login: manejarLogin,
    logout: manejarLogout
    
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);