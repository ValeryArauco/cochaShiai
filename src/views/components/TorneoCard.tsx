'use client';

import { Card, CardContent, Typography, Box, Chip, Stack, Divider, CardActionArea, CardHeader, Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { Torneo } from '@/domain/entities/Torneo'; 
import { format, parseISO, isSameDay, isBefore, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { useRouter } from 'next/navigation';

const StyledCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.2s, box-shadow 0.2s',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[8],
  },
}));

const InfoRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(1),
  color: theme.palette.text.secondary,
}));

interface TorneoCardProps {
  torneo: Torneo;
}

export default function TorneoCard({ torneo }: TorneoCardProps) {
  const router = useRouter();

  const manejarCardClick = () => {
    router.push(`/torneos/${torneo.id}`);
  };

  const calcularEstado = (fechaStr: string | Date) => {
    const fechaTorneo = new Date(fechaStr);
    const hoy = new Date();

    if (isSameDay(fechaTorneo, hoy)) {
      return 'en_progreso';
    } else if (isBefore(startOfDay(fechaTorneo), startOfDay(hoy))) {
      return 'pasado';
    } else {
      return 'futuro';
    }
  };

  const estadoCalculado = calcularEstado(torneo.fecha);

  const obtenerColorEstado = (estado: string) => {
    switch (estado) {
      case 'futuro':
        return 'primary';
      case 'en_progreso':
        return 'success'; 
      case 'pasado':
        return 'default';
      default:
        return 'default';
    }
  };

  const obtenerTextoEstado = (estado: string) => {
    switch (estado) {
      case 'futuro': return 'Próximo';
      case 'en_progreso': return 'Hoy';
      case 'pasado': return 'Finalizado';
      default: return estado;
    }
  };

  const formatearFecha = (fecha: string | Date) => {
    try {
      const dateObj = typeof fecha === 'string' ? parseISO(fecha) : fecha;
      return format(dateObj, 'EEEE d MMMM yyyy', { locale: es });
    } catch {
      return String(fecha);
    }
  };

  const formatearHora = (hora: string) => {
    try {
      return format(new Date(`2000-01-01T${hora}`), 'h:mm a', { locale: es });
    } catch {
      return hora;
    }
  };

  return (
    <StyledCard elevation={2}>
      <CardActionArea onClick={manejarCardClick}  sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }} >
        <CardHeader
          avatar={
            <Avatar sx={{ bgcolor: obtenerColorEstado(estadoCalculado) + '.main' }}>
              <EmojiEventsIcon />
            </Avatar>
          }
          title={
            <Typography variant="h6" component="div" noWrap title={torneo.nombre}>
              {torneo.nombre}
            </Typography>
          }
          action={
            <Chip
              label={obtenerTextoEstado(estadoCalculado)}
              color={obtenerColorEstado(estadoCalculado) as any}
              size="small"
              sx={{ textTransform: 'capitalize', fontWeight: 'bold' }}
            />
          }
          sx={{ pb: 1 }}
        />
        
        <CardContent sx={{ pt: 0, flexGrow: 1 }}>
          <Stack spacing={2}>
            <InfoRow>
              <CalendarTodayIcon fontSize="small" color="action" />
              <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                {formatearFecha(torneo.fecha)}
              </Typography>
            </InfoRow>
            
            <InfoRow>
              <LocationOnIcon fontSize="small" color="action" />
              <Typography variant="body2" noWrap title={torneo.lugar}>
                {torneo.lugar}
              </Typography>
            </InfoRow>
            
            <InfoRow>
              <AccessTimeIcon fontSize="small" color="action" />
              <Typography variant="body2">
                {formatearHora(torneo.hora)}
              </Typography>
            </InfoRow>
            
            <Divider />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Typography variant="body2" color="text.secondary">
                <Box component="span" fontWeight="medium" color="text.primary">
                  {torneo.tatamis}
                </Box> Tatami{torneo.tatamis !== 1 ? 's' : ''}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </CardActionArea>
    </StyledCard>
  );
}