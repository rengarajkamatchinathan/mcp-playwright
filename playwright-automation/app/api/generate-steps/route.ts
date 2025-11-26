import { NextRequest, NextResponse } from 'next/server';
import { generateTestSteps } from '@/lib/gemini';
import { mcpManager } from '@/lib/mcp/mcp-manager';

export async function POST(request: NextRequest) {
  try {
    await mcpManager.init();

    const { url, userPrompt } = await request.json();

    if (!url || !userPrompt) {
      return NextResponse.json(
        { error: 'Missing url or userPrompt' },
        { status: 400 }
      );
    }

    const steps = await generateTestSteps(url, userPrompt);

    return NextResponse.json({ steps });
  } catch (error: any) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}