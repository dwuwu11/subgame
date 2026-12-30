import { Radio, Star, Wrench } from 'lucide-react';
import type { EventCategory } from '../types';

interface CategoryIconProps {
  category: EventCategory;
  size?: number;
  className?: string;
}

export function CategoryIcon({ category, size = 12, className }: CategoryIconProps) {
  switch (category) {
    case 'update':
      return <Wrench size={size} className={className} />;
    case 'banner':
      return <Star size={size} className={className} />;
    case 'stream':
      return <Radio size={size} className={className} />;
    default:
      return <Wrench size={size} className={className} />;
  }
}
