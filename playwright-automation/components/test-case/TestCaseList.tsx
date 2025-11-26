'use client';

import { Plus } from 'lucide-react';
import TestCaseCard from './TestCaseCard';

interface TestCase {
  id: string;
  name: string;
  url: string;
  prompt: string;
  status: 'idle' | 'running' | 'success' | 'failed';
  stepsCompleted: number;
  totalSteps: number;
  duration?: number;
}

interface Props {
  testCases: TestCase[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
}

export default function TestCaseList({ testCases, selectedId, onSelect, onCreateNew }: Props) {
  const runningTests = testCases.filter(tc => tc.status === 'running');
  const idleTests = testCases.filter(tc => tc.status === 'idle');
  const completedTests = testCases.filter(tc => tc.status === 'success' || tc.status === 'failed');

  return (
    <div className="flex flex-col h-full">
      {/* Create Button */}
      <div className="p-4 border-b border-gray-800">
        <button
          onClick={onCreateNew}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-lg"
        >
          <Plus size={20} />
          Create New Test
        </button>
      </div>

      {/* Test List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Running Tests */}
        {runningTests.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              Running ({runningTests.length})
            </h2>
            <div className="space-y-2">
              {runningTests.map((tc) => (
                <TestCaseCard
                  key={tc.id}
                  testCase={tc}
                  isSelected={tc.id === selectedId}
                  onClick={() => onSelect(tc.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Idle Tests */}
        {idleTests.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
              Idle ({idleTests.length})
            </h2>
            <div className="space-y-2">
              {idleTests.map((tc) => (
                <TestCaseCard
                  key={tc.id}
                  testCase={tc}
                  isSelected={tc.id === selectedId}
                  onClick={() => onSelect(tc.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Completed Tests */}
        {completedTests.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
              Completed ({completedTests.length})
            </h2>
            <div className="space-y-2">
              {completedTests.map((tc) => (
                <TestCaseCard
                  key={tc.id}
                  testCase={tc}
                  isSelected={tc.id === selectedId}
                  onClick={() => onSelect(tc.id)}
                />
              ))}
            </div>
          </div>
        )}

        {testCases.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={32} className="text-gray-600" />
            </div>
            <p className="text-gray-400 text-sm">No test cases yet</p>
            <p className="text-gray-600 text-xs mt-1">Click "Create New Test" to get started</p>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className="p-4 border-t border-gray-800 bg-gray-900/50">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-gray-400 text-xs">Total</div>
            <div className="text-white font-bold">{testCases.length}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs">Running</div>
            <div className="text-blue-400 font-bold">{runningTests.length}</div>
          </div>
          <div>
            <div className="text-gray-400 text-xs">Success</div>
            <div className="text-green-400 font-bold">
              {testCases.filter(tc => tc.status === 'success').length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}