export interface TestStep {
  id: string;
  step: string;
  toolName: string;
  args: Record<string, any>;
  status: 'pending' | 'running' | 'success' | 'failed';
  result?: any;
  error?: string;
  duration?: number;
  screenshot?: string; // Base64 screenshot
}