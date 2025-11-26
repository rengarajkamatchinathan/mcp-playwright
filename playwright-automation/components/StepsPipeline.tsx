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
  steps: TestStep[];
  onExecute: () => void;
  onExecuteUpTo: (stepIndex: number) => void;
  isExecuting: boolean;
}

export default function StepsPipeline({ steps, onExecute, onExecuteUpTo, isExecuting }: Props) {
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());

  if (!steps || steps.length === 0) return null;

  const toggleExpand = (stepId: string) => {
    const newExpanded = new Set(expandedSteps);
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId);
    } else {
      newExpanded.add(stepId);
    }
    setExpandedSteps(newExpanded);
  };

  const getStatusIcon = (status: TestStep['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'failed':
        return <XCircle className="text-red-500" size={20} />;
      case 'running':
        return <Loader2 className="text-blue-500 animate-spin" size={20} />;
      default:
        return <Circle className="text-gray-300" size={20} />;
    }
  };

  const getStatusColor = (status: TestStep['status']) => {
    switch (status) {
      case 'success': return 'border-green-500 bg-green-50';
      case 'failed': return 'border-red-500 bg-red-50';
      case 'running': return 'border-blue-500 bg-blue-50';
      default: return 'border-gray-200 bg-white';
    }
  };

  const successCount = steps.filter(s => s.status === 'success').length;
  const failedCount = steps.filter(s => s.status === 'failed').length;
  const pendingCount = steps.filter(s => s.status === 'pending').length;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white mb-2">Test Pipeline</h2>
            <div className="flex gap-4 text-sm">
              <span className="text-green-400 flex items-center gap-1">
                <CheckCircle size={16} /> {successCount} Passed
              </span>
              <span className="text-red-400 flex items-center gap-1">
                <XCircle size={16} /> {failedCount} Failed
              </span>
              <span className="text-gray-400 flex items-center gap-1">
                <Circle size={16} /> {pendingCount} Pending
              </span>
            </div>
          </div>
          <button
            onClick={onExecute}
            disabled={isExecuting}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-lg"
          >
            {isExecuting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play size={18} fill="white" />
                Execute All
              </>
            )}
          </button>
        </div>
      </div>

      {/* Steps List */}
      <div className="p-6 space-y-3">
        {steps.map((step, index) => {
          const isExpanded = expandedSteps.has(step.id);
          
          return (
            <div
              key={step.id}
              className={`border-2 rounded-lg overflow-hidden transition-all ${getStatusColor(step.status)}`}
            >
              {/* Step Header */}
              <div 
                className="p-4 cursor-pointer hover:bg-opacity-80 transition-all"
                onClick={() => toggleExpand(step.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    {getStatusIcon(step.status)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-gray-900">
                        Step {index + 1}
                      </span>
                      <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded font-mono">
                        {step.toolName.replace('playwright_', '')}
                      </span>
                      {step.duration && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock size={12} />
                          {(step.duration / 1000).toFixed(2)}s
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 font-medium">{step.step}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onExecuteUpTo(index);
                      }}
                      disabled={isExecuting || step.status === 'running'}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      title="Run up to this step"
                    >
                      <Play size={14} />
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
                <div className="border-t border-gray-200 bg-white">
                  <div className="p-4 space-y-4">
                    {/* Code Block */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Code size={16} className="text-gray-600" />
                        <span className="text-sm font-semibold text-gray-700">Command</span>
                      </div>
                      <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg text-xs overflow-x-auto">
                        <code>
                          {`await page.${step.toolName.replace('playwright_', '')}(${JSON.stringify(step.args, null, 2)})`}
                        </code>
                      </pre>
                    </div>

                    {/* Arguments */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle size={16} className="text-gray-600" />
                        <span className="text-sm font-semibold text-gray-700">Parameters</span>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        {Object.entries(step.args).map(([key, value]) => (
                          <div key={key} className="flex gap-2 text-sm mb-1">
                            <span className="font-mono text-purple-600">{key}:</span>
                            <span className="font-mono text-gray-700">"{value}"</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Error Details */}
                    {step.error && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <XCircle size={16} className="text-red-600" />
                          <span className="text-sm font-semibold text-red-700">Error</span>
                        </div>
                        <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                          <p className="text-sm text-red-800 font-mono">{step.error}</p>
                        </div>
                      </div>
                    )}

                    {/* Screenshot Placeholder */}
                    {step.status === 'success' && (
  <div>
    <div className="flex items-center gap-2 mb-2">
      <ImageIcon size={16} className="text-gray-600" />
      <span className="text-sm font-semibold text-gray-700">Screenshot</span>
    </div>
    <div className="bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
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
                          <CheckCircle size={16} className="text-green-600" />
                          <span className="text-sm font-semibold text-gray-700">Result</span>
                        </div>
                        <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                          <p className="text-sm text-green-800">✓ Step completed successfully</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="px-6 pb-6">
        <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-500"
            style={{ width: `${(successCount / steps.length) * 100}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          {successCount} of {steps.length} steps completed
        </p>
      </div>
    </div>
  );
}