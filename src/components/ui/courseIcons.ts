import { BookOpen, Boxes, ChartColumn, Container, Database, Layers, Network, Terminal } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const courseIcons: Record<string, LucideIcon> = {
  kafka: Layers,
  kubernetes: Boxes,
  cilium: Network,
  docker: Container,
  redis: Database,
  linux: Terminal,
  clickhouse: ChartColumn,
}

export function getCourseIcon(icon: string): LucideIcon {
  return courseIcons[icon] ?? BookOpen
}
