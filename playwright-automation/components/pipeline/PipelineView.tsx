'use client';

import { TestStep } from '@/lib/types';
import { Play, Pause, Square, CheckCircle, XCircle, Circle } from 'lucide-react';
import StepCard from './StepCard';

interface Props {
  testName: string;
  testUrl: string;
  testPrompt: string;
  steps: TestStep[];
  onExecute: () => void;
  onExecuteUpTo: (stepIndex: number) => void;
  isExecuting: boolean;
}

export default function PipelineView({ 
  testName, 
  testUrl, 
  testPrompt, 
  steps, 
  onExecute, 
  onExecuteUpTo, 
  isExecuting 
}: Props) {
  if (!steps || steps.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Play size={40} className="text-gray-600" />
          </div>
          <p className="text-gray-400 text-lg">No test case selected</p>
          <p className="text-gray-600 text-sm mt-2">Select a test from the sidebar to view details</p>
        </div>
      </div>
    );
  }

  const successCount = steps.filter(s => s.status === 'success').length;
  const failedCount = steps.filter(s => s.status === 'failed').length;
  const pendingCount = steps.filter(s => s.status === 'pending').length;
  const progress = (successCount / steps.length) * 100;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-2">{testName}</h2>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-400 font-mono">{testUrl}</span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={onExecute}
              disabled={isExecuting}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
            >
              {isExecuting ? (
                <>
                  <Pause size={18} />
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

        {/* Stats */}
        <div className="flex gap-6 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle size={16} className="text-green-400" />
            <span className="text-gray-400">Passed:</span>
            <span className="text-white font-bold">{successCount}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <XCircle size={16} className="text-red-400" />
            <span className="text-gray-400">Failed:</span>
            <span className="text-white font-bold">{failedCount}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Circle size={16} className="text-gray-600" />
            <span className="text-gray-400">Pending:</span>
            <span className="text-white font-bold">{pendingCount}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Progress</span>
            <span>{successCount} / {steps.length} steps</span>
          </div>
          <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-blue-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Steps List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {steps.map((step, index) => (
          <StepCard
            key={step.id}
            step={step}
            index={index}
            onRunUpTo={() => onExecuteUpTo(index)}
            isExecuting={isExecuting}
          />
        ))}
      </div>
    </div>
  );
}