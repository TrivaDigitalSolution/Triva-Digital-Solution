import {
  BookOpen,
  Camera,
  Film,
  Globe,
  MessageSquare,
  Play,
  Share2,
  Briefcase,
} from 'lucide-react';
import type { ChannelType } from '../types';

interface ChannelIconProps {
  type: ChannelType;
  className?: string;
}

export function ChannelIcon({ type, className = 'h-4 w-4' }: ChannelIconProps) {
  switch (type) {
    case 'youtube':
      return <Play className={className} aria-hidden="true" />;
    case 'instagram':
      return <Camera className={className} aria-hidden="true" />;
    case 'tiktok':
      return <Film className={className} aria-hidden="true" />;
    case 'x':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'facebook':
      return <Share2 className={className} aria-hidden="true" />;
    case 'linkedin':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'blog':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'website':
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
