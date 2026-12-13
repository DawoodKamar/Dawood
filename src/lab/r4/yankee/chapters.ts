import { EXPERIENCES } from '../../r3/shared/experiences';

export const chapters = EXPERIENCES.map((room) => ({
  ...room,
  name: room.id === 'workshop' ? 'Truck mechanic' : room.name,
  frame: '/lab/r3/front-xray/past-' + room.id + '.webp',
  // Coordinate of the subject on the taller, 3:4 plate
  center: { chemistry: .49, hazmat: .48, workshop: .36 }[room.id],
}));
