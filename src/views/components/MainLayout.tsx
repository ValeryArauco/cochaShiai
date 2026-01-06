'use client';

import { useState, useEffect } from 'react';
import { Box, AppBar, Toolbar, Avatar, Typography, CircularProgress } from '@mui/material';
import Sidebar from '@/views/components/Sidebar';
import { usePathname, useRouter  } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/views/context/AuthContext';
import { IconButton, Menu, MenuItem, ListItemIcon } from '@mui/material';
import { Logout } from '@mui/icons-material';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const [rolUsuario, setRolUsuario] = useState<string | null>(null);
  const [cargandoRol, setCargandoRol] = useState(true);
  const pathname = usePathname();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openDropdown = Boolean(anchorEl);
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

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
  const mostrarSidebar = rolUsuario == 'admin';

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
              <IconButton
                onClick={(e) => setAnchorEl(e.currentTarget)}
                size="small"
                sx={{ p: 0 }}
                aria-controls={openDropdown ? 'account-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={openDropdown ? 'true' : undefined}
              >
                <Avatar sx={{ width: 32, height: 32 }}>U</Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                id="account-menu"
                open={openDropdown}
                onClose={() => setAnchorEl(null)}
                onClick={() => setAnchorEl(null)}
                PaperProps={{
                  elevation: 0,
                  sx: {
                    overflow: 'visible',
                    filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))',
                    mt: 1.5,
                    '& .MuiAvatar-root': {
                      width: 32,
                      height: 32,
                      ml: -0.5,
                      mr: 1,
                    },
                    '&:before': {
                      content: '""',
                      display: 'block',
                      position: 'absolute',
                      top: 0,
                      right: 14,
                      width: 10,
                      height: 10,
                      bgcolor: 'background.paper',
                      transform: 'translateY(-50%) rotate(45deg)',
                      zIndex: 0,
                    },
                  },
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                <MenuItem onClick={handleLogout}>
                  <ListItemIcon>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  Cerrar sesión
                </MenuItem>
              </Menu>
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