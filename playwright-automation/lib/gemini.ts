import { GoogleGenerativeAI } from '@google/generative-ai';
import { mcpManager } from './mcp/mcp-manager';
import { TestStep } from './types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateTestSteps(
  url: string,
  userPrompt: string
): Promise<TestStep[]> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });

  const prompt = `
You are a Playwright automation expert. Generate test steps as a JSON array.

Website: ${url}
Task: ${userPrompt}

CRITICAL: Return ONLY valid JSON array. Each step MUST have:
- "step": string (description)
- "toolName": string (must be one of: playwright_navigate, playwright_click, playwright_fill, playwright_wait, playwright_screenshot)
- "args": object (parameters)

SELECTOR RULES:
✅ GOOD: 'input[name="search_query"]', 'button[aria-label="Search"]', 'a:has-text("Login")'
❌ BAD: 'input#id123', 'div.class1.class2.class3'

EXAMPLE OUTPUT:
[
  {
    "step": "Navigate to YouTube homepage",
    "toolName": "playwright_navigate",
    "args": { "url": "https://www.youtube.com/" }
  },
  {
    "step": "Wait for search box",
    "toolName": "playwright_wait",
    "args": { "selector": "input[name='search_query']", "timeout": 5000 }
  },
  {
    "step": "Fill search query",
    "toolName": "playwright_fill",
    "args": { "selector": "input[name='search_query']", "value": "react tutorials" }
  },
  {
    "step": "Click search button",
    "toolName": "playwright_click",
    "args": { "selector": "button[aria-label='Search']" }
  }
]

Return ONLY the JSON array, no explanation, no markdown.
`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  
  console.log('Gemini raw response:', text);
  
  // Extract JSON from markdown or plain text
  let jsonText = text.trim();
  
  // Remove markdown code blocks
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (codeBlockMatch) {
    jsonText = codeBlockMatch[1].trim();
  }
  
  // Try to find JSON array
  const arrayMatch = jsonText.match(/\[[\s\S]*\]/);
  if (arrayMatch) {
    jsonText = arrayMatch[0];
  }
  
  console.log('Parsed JSON text:', jsonText);
  
  let steps;
  try {
    steps = JSON.parse(jsonText);
  } catch (error) {
    console.error('Failed to parse JSON:', error);
    throw new Error('Failed to parse AI response. Please try again.');
  }
  
  // Validate and map steps
  const validSteps = steps
    .filter((s: any) => s.step && s.toolName && s.args)
    .map((step: any, index: number) => ({
      id: `step-${Date.now()}-${index}`,
      step: String(step.step),
      toolName: String(step.toolName),
      args: step.args || {},
      status: 'pending' as const,
    }));
  
  console.log('Valid steps generated:', validSteps);
  
  if (validSteps.length === 0) {
    throw new Error('No valid steps generated. Please try again with more specific instructions.');
  }
  
  return validSteps;
}

export async function executeTestSteps(
  steps: TestStep[],
  onProgress: (step: TestStep, index: number) => void
): Promise<TestStep[]> {
  const results: TestStep[] = [];

  for (let i = 0; i < steps.length; i++) {
    const step = { ...steps[i] };
    const startTime = Date.now();

    // Validate step before execution
    if (!step.toolName || !step.args) {
      console.error('Invalid step:', step);
      step.status = 'failed';
      step.error = 'Invalid step configuration';
      step.duration = 0;
      results.push(step);
      onProgress(step, i);
      continue;
    }

    try {
      step.status = 'running';
      onProgress(step, i);

      console.log(`Executing step ${i + 1}:`, step.toolName, step.args);

      // Call Playwright MCP tool
      const result = await mcpManager.callPlaywrightTool(
        step.toolName,
        step.args
      );

      step.duration = Date.now() - startTime;

      if (result.isError) {
        step.status = 'failed';
        step.error = result.error?.message || 'Tool execution failed';
      } else {
        step.status = 'success';
        step.result = result;
        
        // Extract screenshot from result
        if (result.content && result.content[0]?.text) {
          try {
            const parsed = JSON.parse(result.content[0].text);
            if (parsed.screenshot) {
              step.screenshot = parsed.screenshot;
            }
          } catch {
            // Not JSON, ignore
          }
        }
      }

      results.push(step);
      onProgress(step, i);

      // Wait 1.5 seconds between steps
      await new Promise(resolve => setTimeout(resolve, 1500));

    } catch (error: any) {
      console.error(`Error executing step ${i}:`, error);
      step.status = 'failed';
      step.error = error.message || 'Unknown error';
      step.duration = Date.now() - startTime;
      results.push(step);
      onProgress(step, i);
    }
  }

  return results;
}