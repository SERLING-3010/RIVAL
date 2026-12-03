// Accesos del inicio (Sprint 33): la ficha va primero (decisión del dueño: la lámina es lo principal),
// y al final los accesos de árbitro y de establecimiento.

import type { User } from '../../domain/models';
import { Card } from './Card';

interface CardsProps {
  user: User;
  onMyCard: () => void;
  onMyCoachCard: () => void;
}

export function MyCardShortcuts({ user, onMyCard, onMyCoachCard }: CardsProps) {
  return (
    <>
      {user.roles.includes('PLAYER') ? (
        <Card
          title="Mi ficha"
          subtitle="Tu lámina, tus atributos y tus cartas: sube jugando"
          onPress={onMyCard}
        />
      ) : null}
      {user.roles.includes('COACH') ? (
        <Card
          title="Mi carta de DT"
          subtitle="Tu formación y tus atributos como DT: suben con los partidos que diriges"
          onPress={onMyCoachCard}
        />
      ) : null}
    </>
  );
}

interface RoleProps {
  user: User;
  onRefereeMatches: () => void;
  onMyVenues: () => void;
}

export function OtherRoleCards({ user, onRefereeMatches, onMyVenues }: RoleProps) {
  return (
    <>
      {user.roles.includes('REFEREE') ? (
        <Card
          title="Mis partidos como árbitro"
          subtitle="Acepta partidos de tus ligas y fija el resultado"
          onPress={onRefereeMatches}
        />
      ) : null}
      {user.roles.includes('VENUE_OWNER') ? (
        <Card
          title="Mi establecimiento"
          subtitle="Registra canchas, publica franjas y confirma reservas"
          onPress={onMyVenues}
        />
      ) : null}
    </>
  );
}
