'use client';

import { Card, CardContent, Typography, Box, Chip, Stack, Divider, CardActionArea, CardHeader, Avatar } from '@mui/material';
import { styled } from '@mui/material/styles';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { Torneo } from '@/lib/supabase';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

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
  const obtenerColorEstado = (estado: string) => {
    switch (estado) {
      case 'futuro':
        return 'primary';
      case 'en_progreso':
        return 'warning';
      case 'pasado':
        return 'default';
      default:
        return 'default';
    }
  };

  const formatearFecha = (fecha: string) => {
    try {
      return format(parseISO(fecha), 'EEEE d MMMM yyyy', { locale: es });
    } catch {
      return fecha;
    }
  };

  const formatearHora = (hora: string) => {
    try {
      return format(new Date(`2000-01-01T${hora}`), 'h:mm a', { locale: es });
    } catch {
      return hora;
    }
  };

  const estadoTexto = {
    futuro: 'Próximo',
    en_progreso: 'En curso',
    pasado: 'Finalizado'
  }[torneo.estado] || torneo.estado;

  return (
    <StyledCard elevation={2}>
      <CardActionArea sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        <CardHeader
          avatar={
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <EmojiEventsIcon />
            </Avatar>
          }
          title={
            <Typography variant="h6" component="div" noWrap>
              {torneo.nombre}
            </Typography>
          }
          action={
            <Chip
              label={estadoTexto}
              color={obtenerColorEstado(torneo.estado)}
              size="small"
              sx={{ textTransform: 'capitalize' }}
            />
          }
          sx={{ pb: 1 }}
        />
        
        <CardContent sx={{ pt: 0, flexGrow: 1 }}>
          <Stack spacing={2}>
            <InfoRow>
              <CalendarTodayIcon fontSize="small" color="action" />
              <Typography variant="body2">
                {formatearFecha(torneo.fecha)}
              </Typography>
            </InfoRow>
            
            <InfoRow>
              <LocationOnIcon fontSize="small" color="action" />
              <Typography variant="body2" noWrap>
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
              
              <Typography variant="body2" color="text.secondary">
                <Box component="span" fontWeight="medium" color="text.primary">
                  {torneo.inscripciones}
                </Box> Inscrito{torneo.inscripciones !== 1 ? 's' : ''}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </CardActionArea>
    </StyledCard>
  );
}