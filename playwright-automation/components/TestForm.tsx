'use client';

import { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';

interface Props {
  onSubmit: (url: string, prompt: string) => void;
  isLoading: boolean;
}

export default function TestForm({ onSubmit, isLoading }: Props) {
  const [url, setUrl] = useState('https://www.youtube.com');
  const [prompt, setPrompt] = useState('Search for "React tutorials" and click the first video');

  return (
    <form 
      onSubmit={(e) => { e.preventDefault(); onSubmit(url, prompt); }} 
      className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
    >
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles size={24} />
          AI Test Generator
        </h2>
      </div>

      <div className="p-6 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Target Website
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Test Instructions
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want to test..."
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
            required
            disabled={isLoading}
          />
          <p className="mt-2 text-xs text-gray-500">
            Be specific: "Login with email test@example.com, search for iPhone 12, add to cart"
          </p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 px-6 rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 font-semibold transition-all shadow-md hover:shadow-lg"
        >
          {isLoading ? (
            <>
              <div className="relative w-5 h-5">
                <div className="absolute inset-0 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
              <span>Generating test steps...</span>
            </>
          ) : (
            <>
              <Play size={20} fill="white" />
              <span>Generate Test Steps</span>
            </>
          )}
        </button>

        {isLoading && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
              <span>Analyzing website structure...</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse animation-delay-200" />
              <span>Creating automation steps...</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse animation-delay-400" />
              <span>Optimizing selectors...</span>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}