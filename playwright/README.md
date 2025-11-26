# Go to playwright folder
cd playwright

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Build the MCP server
npm run build

# Verify build succeeded - should see build/index.js
dir build