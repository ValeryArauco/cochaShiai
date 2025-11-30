'use client';

import { useState } from 'react';
import { Paper, Container, TextField, Button, Typography, Card } from '@mui/material';
import { useRouter } from 'next/navigation';
import { Google } from '@mui/icons-material';


export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const manejarLogin = async () => {
    
    console.log('Login con:', email, password);
    
    router.push('/');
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
          variant="contained"
          fullWidth
          onClick={manejarLogin}
        >
          Entrar
        </Button>
        o
        <Button
          variant="outlined"
          fullWidth
          onClick={manejarLogin}
          startIcon={<Google />}
        >
          Iniciar con Google
        </Button>
        <Button size="small" onClick={manejarLogin} sx={{ textTransform: 'none', pt:2 }}>Cambiar Contraseña</Button>

      </Paper>
    </Container>
  );
}