'use client';

import TestCaseList from '../test-case/TestCaseList';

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

export default function Sidebar({ testCases, selectedId, onSelect, onCreateNew }: Props) {
  return (
    <aside className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col">
      <div className="border-b border-gray-800 p-4">
        <h2 className="text-white font-bold text-lg">Test Cases</h2>
        <p className="text-gray-400 text-xs mt-1">Manage your automation tests</p>
      </div>
      
      <TestCaseList
        testCases={testCases}
        selectedId={selectedId}
        onSelect={onSelect}
        onCreateNew={onCreateNew}
      />
    </aside>
  );
}