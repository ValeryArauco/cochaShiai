'use client';

import { useState } from 'react';
import { Paper, Container, TextField, Button, Typography, Alert } from '@mui/material';
import { useRouter } from 'next/navigation';
import { Google } from '@mui/icons-material';
import { useAuth } from '@/views/context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const manejarLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const rolUsuario = await login(email, password);
      if (rolUsuario === 'admin') {
        router.push('/torneos');
      } else if (rolUsuario === 'entrenador') {
        router.push('/torneos');
      } else {
        router.push('/dashboard');
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container sx={{ 
      mt: 0, 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      justifyContent: 'center',
      backgroundImage: 'url(background.webp)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      minHeight: '100vh',
      width: '100%',
      p: 3
    }}>
      <Paper elevation={3} sx={{ mt: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', p:4, width: {sm:'90vw'}, maxWidth: '500px'}}>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Iniciar Sesión
        </Typography>

        {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}
        
        <form onSubmit={manejarLogin} style={{ width: '100%' }}>
          <TextField
            label="Email"
            type="email"
            fullWidth
            sx={{ mb: 2 }}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          
          <TextField
            label="Contraseña"
            type="password"
            fullWidth
            sx={{ mb: 3 }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          
          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
          >
            {loading ? 'Ingresando...' : 'Entrar'}
          </Button>
        </form>
        
      </Paper>
    </Container>
  );
}