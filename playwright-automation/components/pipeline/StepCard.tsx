'use client';

import { TestStep } from '@/lib/types';
import { 
  CheckCircle, 
  XCircle, 
  Circle, 
  Loader2, 
  ChevronDown, 
  ChevronRight,
  Code,
  Play,
  AlertCircle,
  Clock,
  Image as ImageIcon
} from 'lucide-react';
import { useState } from 'react';

interface Props {
  step: TestStep;
  index: number;
  onRunUpTo: () => void;
  isExecuting: boolean;
}

export default function StepCard({ step, index, onRunUpTo, isExecuting }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Safety check
  if (!step || !step.toolName) {
    return null;
  }

  const getStatusIcon = (status: TestStep['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="text-green-400" size={20} />;
      case 'failed':
        return <XCircle className="text-red-400" size={20} />;
      case 'running':
        return <Loader2 className="text-blue-400 animate-spin" size={20} />;
      default:
        return <Circle className="text-gray-600" size={20} />;
    }
  };

  const getStatusColor = (status: TestStep['status']) => {
    switch (status) {
      case 'success': return 'border-green-500/50 bg-green-500/5';
      case 'failed': return 'border-red-500/50 bg-red-500/5';
      case 'running': return 'border-blue-500/50 bg-blue-500/5';
      default: return 'border-gray-700 bg-gray-800/30';
    }
  };

  return (
    <div className={`border-2 rounded-lg overflow-hidden transition-all ${getStatusColor(step.status)}`}>
      {/* Step Header */}
      <div 
        className="p-4 cursor-pointer hover:bg-white/5 transition-all"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {getStatusIcon(step.status)}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-white">
                Step {index + 1}
              </span>
              <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded font-mono">
                {step.toolName.replace('playwright_', '')}
              </span>
              {step.duration !== undefined && step.duration !== null && (
                <span className="text-xs text-gray-500 flex items-center gap-1 font-mono">
                  <Clock size={12} />
                  {(step.duration / 1000).toFixed(2)}s
                </span>
              )}
            </div>
            <p className="text-sm text-gray-300 font-medium">{step.step || 'No description'}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRunUpTo();
              }}
              disabled={isExecuting || step.status === 'running'}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1"
              title="Run up to this step"
            >
              <Play size={12} />
              Run
            </button>
            {isExpanded ? (
              <ChevronDown className="text-gray-400" size={20} />
            ) : (
              <ChevronRight className="text-gray-400" size={20} />
            )}
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-gray-700 bg-gray-900/50">
          <div className="p-4 space-y-4">
            {/* Code Block */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Code size={16} className="text-gray-400" />
                <span className="text-sm font-semibold text-gray-300">Command</span>
              </div>
              <pre className="bg-gray-950 border border-gray-800 text-gray-100 p-3 rounded-lg text-xs overflow-x-auto font-mono">
                <code>
                  {`await page.${step.toolName.replace('playwright_', '')}(${JSON.stringify(step.args || {}, null, 2)})`}
                </code>
              </pre>
            </div>

            {/* Arguments */}
            {step.args && Object.keys(step.args).length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle size={16} className="text-gray-400" />
                  <span className="text-sm font-semibold text-gray-300">Parameters</span>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
                  {Object.entries(step.args).map(([key, value]) => (
                    <div key={key} className="flex gap-2 text-sm mb-1">
                      <span className="font-mono text-purple-400">{key}:</span>
                      <span className="font-mono text-gray-300">"{String(value)}"</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error Details */}
            {step.error && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <XCircle size={16} className="text-red-400" />
                  <span className="text-sm font-semibold text-red-400">Error</span>
                </div>
                <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg">
                  <p className="text-sm text-red-300 font-mono whitespace-pre-wrap">{step.error}</p>
                </div>
              </div>
            )}

            {/* Screenshot */}
            {step.screenshot && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <ImageIcon size={16} className="text-gray-400" />
                  <span className="text-sm font-semibold text-gray-300">Screenshot</span>
                </div>
                <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
                  <img 
                    src={`data:image/png;base64,${step.screenshot}`}
                    alt={`Screenshot of ${step.step}`}
                    className="w-full h-auto"
                  />
                </div>
              </div>
            )}

            {/* Result */}
            {step.result && !step.error && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={16} className="text-green-400" />
                  <span className="text-sm font-semibold text-gray-300">Result</span>
                </div>
                <div className="bg-green-500/10 border border-green-500/30 p-3 rounded-lg">
                  <p className="text-sm text-green-300">✓ Step completed successfully</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}