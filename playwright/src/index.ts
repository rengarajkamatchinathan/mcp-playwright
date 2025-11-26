#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { chromium, Browser, Page, BrowserContext } from "playwright";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

let browser: Browser | null = null;
let context: BrowserContext | null = null;
let page: Page | null = null;

// Screenshot directory
const screenshotDir = join(process.cwd(), "screenshots");
if (!existsSync(screenshotDir)) {
  mkdirSync(screenshotDir, { recursive: true });
}

async function initBrowser(): Promise<Page> {
  if (!browser) {
    console.error("🚀 Launching Chromium browser...");
    browser = await chromium.launch({
      headless: false,
      slowMo: 500,
    });
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    page = await context.newPage();
    console.error("✅ Browser initialized");
  }
  return page!;
}

async function captureScreenshot(stepName: string): Promise<string> {
  if (!page) return "";
  
  try {
    const timestamp = Date.now();
    const filename = `${stepName}_${timestamp}.png`;
    const filepath = join(screenshotDir, filename);
    
    await page.screenshot({ path: filepath, fullPage: false });
    
    // Read and convert to base64
    const imageBuffer = readFileSync(filepath);
    const base64Image = imageBuffer.toString('base64');
    
    console.error(`📸 Screenshot saved: ${filename}`);
    return base64Image;
  } catch (error) {
    console.error("Failed to capture screenshot:", error);
    return "";
  }
}

const server = new Server(
  {
    name: "playwright-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "playwright_navigate",
        description: "Navigate to a URL",
        inputSchema: {
          type: "object",
          properties: {
            url: { type: "string", description: "The URL to navigate to" },
          },
          required: ["url"],
        },
      },
      {
        name: "playwright_click",
        description: "Click an element on the page",
        inputSchema: {
          type: "object",
          properties: {
            selector: {
              type: "string",
              description: "CSS selector of element to click",
            },
          },
          required: ["selector"],
        },
      },
      {
        name: "playwright_fill",
        description: "Fill an input field",
        inputSchema: {
          type: "object",
          properties: {
            selector: {
              type: "string",
              description: "CSS selector of input field",
            },
            value: { type: "string", description: "Value to fill" },
          },
          required: ["selector", "value"],
        },
      },
      {
        name: "playwright_screenshot",
        description: "Take a screenshot",
        inputSchema: {
          type: "object",
          properties: {
            path: { type: "string", description: "Path to save screenshot" },
          },
        },
      },
      {
        name: "playwright_evaluate",
        description: "Execute JavaScript in the page context",
        inputSchema: {
          type: "object",
          properties: {
            script: {
              type: "string",
              description: "JavaScript code to execute",
            },
          },
          required: ["script"],
        },
      },
      {
        name: "playwright_wait",
        description: "Wait for a selector to appear",
        inputSchema: {
          type: "object",
          properties: {
            selector: {
              type: "string",
              description: "CSS selector to wait for",
            },
            timeout: {
              type: "number",
              description: "Timeout in milliseconds",
            },
          },
          required: ["selector"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (!args) {
    return {
      content: [
        {
          type: "text",
          text: "Error: No arguments provided",
        },
      ],
      isError: true,
    };
  }

  try {
    const page = await initBrowser();
    let screenshot = "";

    switch (name) {
      case "playwright_navigate": {
        const url = args.url as string;
        await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
        screenshot = await captureScreenshot("navigate");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                message: `Successfully navigated to ${url}`,
                screenshot,
              }),
            },
          ],
        };
      }

      case "playwright_click": {
        const selector = args.selector as string;
        await page.click(selector, { timeout: 10000 });
        await page.waitForLoadState("networkidle");
        screenshot = await captureScreenshot("click");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                message: `Successfully clicked element: ${selector}`,
                screenshot,
              }),
            },
          ],
        };
      }

      case "playwright_fill": {
        const selector = args.selector as string;
        const value = args.value as string;
        await page.fill(selector, value, { timeout: 10000 });
        screenshot = await captureScreenshot("fill");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                message: `Successfully filled ${selector} with value`,
                screenshot,
              }),
            },
          ],
        };
      }

      case "playwright_screenshot": {
        const screenshotPath = (args.path as string) || "screenshot.png";
        await page.screenshot({ path: screenshotPath });
        screenshot = await captureScreenshot("manual");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                message: `Screenshot saved to ${screenshotPath}`,
                screenshot,
              }),
            },
          ],
        };
      }

      case "playwright_evaluate": {
        const script = args.script as string;
        const evalFunction = new Function(`return ${script}`)();
        const result = await page.evaluate(evalFunction);
        screenshot = await captureScreenshot("evaluate");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                result: result,
                screenshot,
              }),
            },
          ],
        };
      }

      case "playwright_wait": {
        const selector = args.selector as string;
        const timeout = (args.timeout as number) || 10000;
        await page.waitForSelector(selector, { timeout });
        screenshot = await captureScreenshot("wait");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                message: `Element ${selector} appeared`,
                screenshot,
              }),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: any) {
    console.error(`Error executing ${name}:`, error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Playwright MCP Server is running on stdio");

  // Cleanup on exit
  process.on("SIGINT", async () => {
    console.error("Shutting down...");
    if (browser) {
      await browser.close();
    }
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    console.error("Shutting down...");
    if (browser) {
      await browser.close();
    }
    process.exit(0);
  });
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});