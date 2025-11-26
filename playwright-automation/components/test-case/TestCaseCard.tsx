'use client';

import { Globe, Clock, CheckCircle, PlayCircle } from 'lucide-react';
import StatusBadge from '../shared/StatusBadge';

interface TestCase {
  id: string;
  name: string;
  url: string;
  prompt: string;
  status: 'idle' | 'running' | 'success' | 'failed';
  stepsCompleted: number;
  totalSteps: number;
  duration?: number;
  lastRun?: string;
}

interface Props {
  testCase: TestCase;
  isSelected: boolean;
  onClick: () => void;
}

export default function TestCaseCard({ testCase, isSelected, onClick }: Props) {
  const getFavicon = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
      return null;
    }
  };

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg border transition-all ${
        isSelected
          ? 'bg-gray-800 border-blue-500 shadow-lg shadow-blue-500/20'
          : 'bg-gray-800/50 border-gray-700 hover:bg-gray-800 hover:border-gray-600'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Favicon */}
        <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
          {getFavicon(testCase.url) ? (
            <img src={getFavicon(testCase.url)!} alt="" className="w-6 h-6" />
          ) : (
            <Globe size={20} className="text-gray-400" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold text-sm mb-1 truncate">
            {testCase.name}
          </h3>
          <p className="text-gray-400 text-xs mb-2 truncate">
            {testCase.url}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-2 mb-2">
            <StatusBadge status={testCase.status} size="sm" />
            {testCase.status !== 'idle' && (
              <span className="text-xs text-gray-500 font-mono">
                {testCase.stepsCompleted}/{testCase.totalSteps}
              </span>
            )}
          </div>

          {/* Duration */}
          {testCase.duration !== undefined && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock size={12} />
              {testCase.duration > 60
                ? `${Math.floor(testCase.duration / 60)}m ${testCase.duration % 60}s`
                : `${testCase.duration}s`}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        {testCase.status === 'idle' && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              // Handle quick run
            }}
            className="p-2 hover:bg-gray-700 rounded transition-colors"
          >
            <PlayCircle size={16} className="text-gray-400" />
          </button>
        )}
      </div>
    </button>
  );
}