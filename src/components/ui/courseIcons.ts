import { BookOpen, Boxes, Container, Database, Layers, Network } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const courseIcons: Record<string, LucideIcon> = {
  kafka: Layers,
  kubernetes: Boxes,
  cilium: Network,
  docker: Container,
  redis: Database,
}

export function getCourseIcon(icon: string): LucideIcon {
  return courseIcons[icon] ?? BookOpen
}
