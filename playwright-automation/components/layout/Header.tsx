'use client';

import { Terminal, Settings, Moon, Sun } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <header className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <Terminal size={28} className="text-blue-400" />
        <div>
          <h1 className="text-white font-bold text-lg">Playwright Studio</h1>
          <p className="text-gray-400 text-xs">Browser Automation Testing</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="text-gray-400 hover:text-white transition-colors">
          <Settings size={20} />
        </button>
        <button 
          onClick={() => setDarkMode(!darkMode)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
            U
          </div>
        </div>
      </div>
    </header>
  );
}