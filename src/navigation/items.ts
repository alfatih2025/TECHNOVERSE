import { BookOpen, Boxes, CircuitBoard, FolderKanban, Gauge, House, LifeBuoy, Settings2, Waypoints, Play } from 'lucide-react';
export const navigation = [
  { label: 'Home', path: '/', Icon: House },
  { label: 'Learning Center', path: '/learn', Icon: BookOpen },
  { label: 'Component Library', path: '/components', Icon: Boxes },
  { label: 'Virtual Electronics Lab', path: '/electronics-lab', Icon: CircuitBoard },
  { label: 'Robotics Laboratory', path: '/robotics-lab', Icon: Waypoints },
  { label: 'Robotics Simulation', path: '/robotics-simulation', Icon: Play },
  { label: 'My Projects', path: '/projects', Icon: FolderKanban },
  { label: 'Learning Progress', path: '/progress', Icon: Gauge },
  { label: 'Documentation', path: '/docs', Icon: LifeBuoy },
  { label: 'Settings', path: '/settings', Icon: Settings2 },
];
