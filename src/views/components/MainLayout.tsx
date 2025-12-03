'use client';

import { useState, useEffect } from 'react';
import { Box, AppBar, Toolbar, Avatar, Typography, CircularProgress } from '@mui/material';
import Sidebar from '@/views/components/Sidebar';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const [rolUsuario, setRolUsuario] = useState<string | null>(null);
  const [cargandoRol, setCargandoRol] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    const obtenerRol = async () => {
      if (pathname === '/login') {
        setCargandoRol(false);
        return;
      }

      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          const { data } = await supabase
            .from('perfiles')
            .select('rol')
            .eq('id', session.user.id)
            .single();

          if (data) {
            setRolUsuario(data.rol);
          }
        }
      } catch (error) {
        console.error("Error obteniendo rol", error);
      } finally {
        setCargandoRol(false);
      }
    };

    obtenerRol();
  }, [pathname]);

  if (pathname === '/login') {
    return <Box sx={{ minHeight: '100vh', display: 'flex' }}>{children}</Box>;
  }

  if (cargandoRol) {
    return (
      <Box sx={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const toggleDrawer = () => setOpen(!open);
  const mostrarSidebar = rolUsuario !== 'entrenador';

  return (
    <Box sx={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      
      {mostrarSidebar && (
        <Sidebar 
          menuActual={pathname.includes('/torneos') ? 'torneos' : ''} 
          onMenuClick={() => {}} 
          open={open}
          onDrawerClose={toggleDrawer}
        />
      )}
      
      <Box 
        component="main" 
        sx={{ 
          flexGrow: 1, 
          display: 'flex',
          flexDirection: 'column',
          height: '100%', 
          overflow: 'hidden',
          backgroundColor: '#f5f5f5' 
        }}
      >
        <AppBar position="sticky" color="default" elevation={0} sx={{ zIndex: 10 }}>
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              CochaShiai
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant="caption" sx={{ color: 'gray' }}>
                {rolUsuario?.toUpperCase()}
              </Typography>
              <Avatar>U</Avatar>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3 }}>
             {children}
        </Box>
      </Box>
    </Box>
  );
}