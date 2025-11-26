import { NextRequest } from 'next/server';
import { executeTestSteps } from '@/lib/gemini';
import { mcpManager } from '@/lib/mcp/mcp-manager';
import { TestStep } from '@/lib/types';

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();

  try {
    await mcpManager.init();

    const { steps } = await request.json();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          await executeTestSteps(steps, (step: TestStep, index: number) => {
            const data = JSON.stringify({ step, index });
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          });

          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error: any) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: error.message })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500 }
    );
  }
}