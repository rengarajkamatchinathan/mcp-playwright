import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export interface MCPToolInfo {
  name: string;
  description?: string;
  inputSchema: any;
}

export class SimpleMCPClient {
  private client?: Client;
  private isConnected = false;
  public toolInfo: MCPToolInfo[] = [];

  constructor(
    private name: string,
    private command: string,
    private args: string[],
  ) {}

  async connect(): Promise<void> {
    if (this.isConnected && this.client) return;

    console.log(`🔌 Connecting to ${this.name} MCP server...`);

    this.client = new Client({
      name: `playwright-automation`,
      version: "1.0.0",
    });

    const transport = new StdioClientTransport({
      command: this.command,
      args: this.args,
      env: process.env as Record<string, string>,
    });

    await this.client.connect(transport);
    this.isConnected = true;

    // Load available tools
    const toolResponse = await this.client.listTools();
    this.toolInfo = toolResponse.tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    }));

    console.log(`✅ Connected! Available tools: ${this.toolInfo.map(t => t.name).join(', ')}`);
  }

  async callTool(toolName: string, args: any): Promise<any> {
    if (!toolName) {
      console.error('❌ Tool name is undefined');
      return {
        success: false,
        isError: true,
        error: {
          message: 'Tool name is required',
          name: 'INVALID_TOOL_NAME',
        },
      };
    }

    if (!this.client) {
      await this.connect();
    }

    console.log(`🔧 Calling tool: ${toolName}`, args);

    try {
      const result = await this.client!.callTool({
        name: toolName,
        arguments: args || {},
      });

      return {
        success: true,
        content: result.content,
      };
    } catch (error: any) {
      console.error(`❌ Tool call failed:`, error);
      return {
        success: false,
        isError: true,
        error: {
          message: error.message,
          name: error.name || 'ERROR',
        },
      };
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = undefined;
      this.isConnected = false;
      console.log(`🔌 Disconnected from ${this.name}`);
    }
  }
}