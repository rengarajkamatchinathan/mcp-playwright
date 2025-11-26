'use client';

import { Circle, CheckCircle, XCircle, Loader2, Clock } from 'lucide-react';

type Status = 'idle' | 'running' | 'success' | 'failed' | 'pending';

interface Props {
  status: Status;
  size?: 'sm' | 'md' | 'lg';
}

export default function StatusBadge({ status, size = 'md' }: Props) {
  const configs = {
    idle: {
      bg: 'bg-gray-700',
      text: 'text-gray-300',
      icon: Circle,
      label: 'Idle',
    },
    running: {
      bg: 'bg-blue-500/20',
      text: 'text-blue-400',
      icon: Loader2,
      label: 'Running',
      animate: true,
    },
    success: {
      bg: 'bg-green-500/20',
      text: 'text-green-400',
      icon: CheckCircle,
      label: 'Success',
    },
    failed: {
      bg: 'bg-red-500/20',
      text: 'text-red-400',
      icon: XCircle,
      label: 'Failed',
    },
    pending: {
      bg: 'bg-yellow-500/20',
      text: 'text-yellow-400',
      icon: Clock,
      label: 'Pending',
    },
  };

  const config = configs[status];
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  return (
    <span className={`inline-flex items-center ${sizeClasses[size]} ${config.bg} ${config.text} rounded-full font-medium`}>
      <Icon size={size === 'sm' ? 12 : size === 'md' ? 14 : 16} className={config.animate ? 'animate-spin' : ''} />
      {config.label}
    </span>
  );
}