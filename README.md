Step 1: Setup Playwright MCP Server
cd playwright

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Build the MCP server
npm run build

# Verify build succeeded - should see build/index.js
dir build


Step 2: Setup Next.js Application
cd ..

# Go to playwright-automation folder
cd playwright-automation

# Install dependencies
npm install

# Install required packages
npm install @modelcontextprotocol/sdk @google/generative-ai lucide-react

# Install Playwright for this project too (for browser binaries)
npm install playwright
npx playwright install chromium

/playwright-automation
env:
GEMINI_API_KEY=AIzaSyA3qxfluocLwWj_iLhKtxV3OyRcS_ldPI
