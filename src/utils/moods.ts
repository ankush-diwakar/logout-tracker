import {
  Rocket, PartyPopper, TreePalm, Sofa, Pizza, Coffee, Beer, Gamepad2, Target, Music,
  Sunset, Bike, Sparkles, Zap, Popcorn, Headphones, BedDouble, Plane, Dumbbell, Footprints,
  Utensils, BookOpen, Mountain, Waves, Train,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface LogoutMood {
  id: string;
  Icon: LucideIcon;
  punchline: string;
}

export const LOGOUT_MOODS: LogoutMood[] = [
  { id: 'rocket', Icon: Rocket, punchline: 'Blasting off from the desk into freedom.' },
  { id: 'run', Icon: Footprints, punchline: 'No walking allowed after punch-out time.' },
  { id: 'party', Icon: PartyPopper, punchline: 'Another day conquered.' },
  { id: 'beach', Icon: TreePalm, punchline: 'Mentally on a tropical hammock already.' },
  { id: 'couch', Icon: Sofa, punchline: 'Reserved spot on the couch is calling.' },
  { id: 'pizza', Icon: Pizza, punchline: 'Calories don’t count after logging out.' },
  { id: 'coffee', Icon: Coffee, punchline: 'Swapping emergency coffee for calm tea.' },
  { id: 'beer', Icon: Beer, punchline: 'Time to clink glasses with the evening.' },
  { id: 'game', Icon: Gamepad2, punchline: 'Closing the IDE, launching the game library.' },
  { id: 'target', Icon: Target, punchline: 'Hours clocked with razor-sharp precision.' },
  { id: 'music', Icon: Music, punchline: 'Sliding out the door in style.' },
  { id: 'sunset', Icon: Sunset, punchline: 'Catching the sunset before it’s gone.' },
  { id: 'bike', Icon: Bike, punchline: 'Pedaling into the evening breeze.' },
  { id: 'sparkles', Icon: Sparkles, punchline: 'Clean exit, zero pending PRs.' },
  { id: 'zap', Icon: Zap, punchline: 'Clocking out at supernatural speed.' },
  { id: 'popcorn', Icon: Popcorn, punchline: 'Queue up the shows, work is done.' },
  { id: 'headphones', Icon: Headphones, punchline: 'Meeting audio → favourite tunes.' },
  { id: 'bed', Icon: BedDouble, punchline: 'Gravity is pulling straight toward the bed.' },
  { id: 'plane', Icon: Plane, punchline: 'Do Not Disturb: permanently on.' },
  { id: 'gym', Icon: Dumbbell, punchline: 'Trading the keyboard for the gym.' },
  { id: 'dinner', Icon: Utensils, punchline: 'Dinner is the only meeting left.' },
  { id: 'book', Icon: BookOpen, punchline: 'A chapter that isn’t documentation.' },
  { id: 'mountain', Icon: Mountain, punchline: 'Fresh air, no notifications.' },
  { id: 'waves', Icon: Waves, punchline: 'Riding the wave all the way home.' },
  { id: 'train', Icon: Train, punchline: 'Next stop: anywhere but here.' },
];

export function getRandomMood(excludeId?: string): LogoutMood {
  const pool = excludeId ? LOGOUT_MOODS.filter((m) => m.id !== excludeId) : LOGOUT_MOODS;
  return pool[Math.floor(Math.random() * pool.length)] ?? LOGOUT_MOODS[0];
}

export function getMoodById(id?: string): LogoutMood {
  return LOGOUT_MOODS.find((m) => m.id === id) ?? LOGOUT_MOODS[0];
}
