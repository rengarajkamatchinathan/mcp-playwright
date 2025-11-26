# 🚀 Playwright MCP + Next.js Automation Setup

This guide explains how to set up the **Playwright MCP Server** and integrate it with a **Next.js automation app**.

---

## 📦 Step 1: Setup Playwright MCP Server

```bash
cd playwright

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Build the MCP server
npm run build

# Verify the build output
dir build
# ✔️ Ensure build/index.js exists
```

---

## ⚛️ Step 2: Setup Next.js Automation App

```bash
cd ..
cd playwright-automation

# Install project dependencies
npm install

# Install required assistant/MCP packages
npm install @modelcontextprotocol/sdk @google/generative-ai lucide-react

# Install Playwright (browser binaries required here too)
npm install playwright
npx playwright install chromium
```

---

## 🔐 Environment Variables

Create a `.env` file in **/playwright-automation**:

```
GEMINI_API_KEY=AIzaSyA3qxfluocLwWj_iLhKtxV3OyRcS_ldPI
```

---

## 📁 Folder Structure

```
root/
 ├── playwright/                 # MCP server
 │    ├── src/
 │    ├── build/                 # Generated after build
 │    └── package.json
 └── playwright-automation/      # Next.js app with MCP integration
      ├── pages/
      ├── components/
      └── package.json
```

---

## ▶️ Running the System
### 2️⃣ Start the Next.js Application

```bash
cd playwright-automation
npm run dev
```

---

## 🧩 How Everything Connects

* **Playwright MCP Server**
  Provides an MCP tool that can run Playwright scripts.

* **Next.js App (playwright-automation)**

  * Sends commands to the MCP server
  * Uses Gemini/OpenAI to generate test scripts
  * Executes browser automation through the MCP tool

This creates a full **AI → MCP → Playwright** workflow.
