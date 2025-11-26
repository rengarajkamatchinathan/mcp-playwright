'use client';

import { useState } from 'react';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import MainPanel from '@/components/layout/MainPanel';
import CreateTestModal from '@/components/test-case/CreateTestModal';
import { TestStep } from '@/lib/types';

interface TestCase {
  id: string;
  name: string;
  url: string;
  prompt: string;
  status: 'idle' | 'running' | 'success' | 'failed';
  stepsCompleted: number;
  totalSteps: number;
  duration?: number;
  steps: TestStep[];
}

export default function Dashboard() {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  const selectedTest = testCases.find(tc => tc.id === selectedTestId);

  const handleCreateTest = async (name: string, url: string, prompt: string) => {
    setIsGenerating(true);

    try {
      const res = await fetch('/api/generate-steps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, userPrompt: prompt }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to generate steps');
      }

      const data = await res.json();
      
      console.log('Generated steps:', data.steps);
      
      if (!data.steps || data.steps.length === 0) {
        throw new Error('No steps were generated');
      }
      
      const newTest: TestCase = {
        id: Date.now().toString(),
        name,
        url,
        prompt,
        status: 'idle',
        stepsCompleted: 0,
        totalSteps: data.steps.length,
        steps: data.steps,
      };

      console.log('New test case:', newTest);

      setTestCases(prev => [...prev, newTest]);
      setSelectedTestId(newTest.id);
      setIsModalOpen(false);
    } catch (error: any) {
      console.error('Create test error:', error);
      alert('Error: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExecute = async (upToIndex?: number) => {
    if (!selectedTest) {
      console.error('No test selected');
      return;
    }

    console.log('Executing test:', selectedTest.name);
    console.log('Steps to execute:', selectedTest.steps);

    setIsExecuting(true);
    
    // Update status to running
    setTestCases(prev => prev.map(tc => 
      tc.id === selectedTestId 
        ? { ...tc, status: 'running' as const }
        : tc
    ));

    const stepsToExecute = upToIndex !== undefined 
      ? selectedTest.steps.slice(0, upToIndex + 1) 
      : selectedTest.steps;

    console.log('Steps to execute:', stepsToExecute);

    try {
      const res = await fetch('/api/execute-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ steps: stepsToExecute }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      const startTime = Date.now();

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                const duration = Math.floor((Date.now() - startTime) / 1000);
                
                setTestCases(prev => prev.map(tc => {
                  if (tc.id === selectedTestId) {
                    const completed = tc.steps.filter(s => s.status === 'success').length;
                    const hasFailed = tc.steps.some(s => s.status === 'failed');
                    return {
                      ...tc,
                      status: hasFailed ? 'failed' as const : 'success' as const,
                      stepsCompleted: completed,
                      duration,
                    };
                  }
                  return tc;
                }));
                break;
              }

              try {
                const { step, index } = JSON.parse(data);
                console.log('Step update:', index, step);
                
                setTestCases(prev => prev.map(tc => {
                  if (tc.id === selectedTestId) {
                    const newSteps = [...tc.steps];
                    newSteps[index] = step;
                    const completed = newSteps.filter(s => s.status === 'success').length;
                    return {
                      ...tc,
                      steps: newSteps,
                      stepsCompleted: completed,
                    };
                  }
                  return tc;
                }));
              } catch (e) {
                console.error('Failed to parse step update:', e);
              }
            }
          }
        }
      }
    } catch (error: any) {
      console.error('Execute error:', error);
      alert('Error: ' + error.message);
      setTestCases(prev => prev.map(tc => 
        tc.id === selectedTestId 
          ? { ...tc, status: 'failed' as const }
          : tc
      ));
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-950">
      <Header />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          testCases={testCases}
          selectedId={selectedTestId}
          onSelect={setSelectedTestId}
          onCreateNew={() => setIsModalOpen(true)}
        />
        
        <MainPanel
          testName={selectedTest?.name || ''}
          testUrl={selectedTest?.url || ''}
          testPrompt={selectedTest?.prompt || ''}
          steps={selectedTest?.steps || []}
          onExecute={() => handleExecute()}
          onExecuteUpTo={(index) => handleExecute(index)}
          isExecuting={isExecuting}
        />
      </div>

      <CreateTestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={handleCreateTest}
        isLoading={isGenerating}
      />
    </div>
  );
}