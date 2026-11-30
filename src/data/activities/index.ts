import { ActivityDefinition, AgeGroup, WorldId } from '../../types';
import { LAB_ACTIVITIES } from './lab';
import { COLORS_ACTIVITIES } from './colors';
import { INCLUSIVE_ACTIVITIES } from './inclusive';
import { ROBOTICS_ACTIVITIES } from './robotics';
import { NATURE_ACTIVITIES } from './nature';
import { SMART_ACTIVITIES } from './smart';

export const ALL_ACTIVITIES: ActivityDefinition[] = [
  ...LAB_ACTIVITIES,
  ...COLORS_ACTIVITIES,
  ...INCLUSIVE_ACTIVITIES,
  ...ROBOTICS_ACTIVITIES,
  ...NATURE_ACTIVITIES,
  ...SMART_ACTIVITIES,
];

export function getActivitiesForWorldAndAge(
  worldId: WorldId,
  ageGroup: AgeGroup
): ActivityDefinition[] {
  return ALL_ACTIVITIES.filter(
    (a) => a.worldId === worldId && a.ageGroup === ageGroup
  ).sort((a, b) => a.order - b.order);
}

export function getActivityById(id: string): ActivityDefinition | undefined {
  return ALL_ACTIVITIES.find((a) => a.id === id);
}
