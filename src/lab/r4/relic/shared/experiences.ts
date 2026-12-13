import { EXPERIENCES as original } from '../../../r3/shared/experiences';
export { SITE } from '../../../r3/shared/experiences';
export const FRONT = '/lab/r4/relic/';
export const EXPERIENCES = original.map(room => ({...room, href: FRONT + room.id + '/'}));
export const experience = (id: string) => EXPERIENCES.find(room => room.id === id);
export const nextExperience = (id: string) => EXPERIENCES[(1 + EXPERIENCES.findIndex(room => room.id === id)) % EXPERIENCES.length];
