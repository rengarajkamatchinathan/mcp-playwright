'use client';

import PipelineView from '../pipeline/PipelineView';
import { TestStep } from '@/lib/types';

interface Props {
  testName: string;
  testUrl: string;
  testPrompt: string;
  steps: TestStep[];
  onExecute: () => void;
  onExecuteUpTo: (stepIndex: number) => void;
  isExecuting: boolean;
}

export default function MainPanel(props: Props) {
  return (
    <main className="flex-1 bg-gray-900">
      <PipelineView {...props} />
    </main>
  );
}