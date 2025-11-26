import { SimpleMCPClient } from './mcp-client';
import path from 'path';

class MCPManager {
  private playwrightClient?: SimpleMCPClient;
  private initialized = false;

  async init() {
    if (this.initialized) return;

    console.log('🚀 Initializing MCP Manager...');

    // Correct path: Go up to parent directory, then into playwright folder
    const serverPath = path.join(
      process.cwd(),
      '..',
      'playwright',
      'build',
      'index.js'
    );

    console.log('🔍 Looking for MCP server at:', serverPath);

    this.playwrightClient = new SimpleMCPClient(
      'playwright',
      'node',
      [serverPath]
    );

    await this.playwrightClient.connect();
    this.initialized = true;

    console.log('✅ MCP Manager initialized');
  }

  async callPlaywrightTool(toolName: string, args: any) {
    if (!this.playwrightClient) {
      await this.init();
    }
    return this.playwrightClient!.callTool(toolName, args);
  }

  getAvailableTools() {
    return this.playwrightClient?.toolInfo || [];
  }

  async cleanup() {
    if (this.playwrightClient) {
      await this.playwrightClient.disconnect();
    }
  }
}

const mcpManager = new MCPManager();

export { mcpManager };