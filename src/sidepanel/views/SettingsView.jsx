import React, { useState, useEffect } from 'react';
import { useStore } from '../../shared/store.js';
import { Settings, Save, Key, Sliders, RefreshCw, Info, Trash2 } from 'lucide-react';

export default function SettingsView() {
  const { settings, updateSettings, setToast } = useStore();
  
  const [autoGroup, setAutoGroup] = useState(settings.autoGroup);
  const [inactiveThresholdMin, setInactiveThresholdMin] = useState(settings.inactiveThresholdMin);
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey || '');

  // Sync state with store changes
  useEffect(() => {
    setAutoGroup(settings.autoGroup);
    setInactiveThresholdMin(settings.inactiveThresholdMin);
    setGeminiApiKey(settings.geminiApiKey || '');
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    await updateSettings({
      autoGroup,
      inactiveThresholdMin: parseInt(inactiveThresholdMin, 10),
      geminiApiKey
    });
  };

  const handleClearCache = async () => {
    if (window.confirm('Are you sure you want to reset all ContextFlow data? This will clear all saved workspaces.')) {
      await chrome.storage.local.clear();
      // Force reload service worker or extension UI to hydrate default states
      chrome.runtime.reload();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-bg-tertiary px-4 py-3 bg-bg-secondary shrink-0">
        <div>
          <h2 className="text-sm font-bold text-text-primary">Settings</h2>
          <p className="text-[10px] text-text-secondary mt-0.5">Configure extension preferences</p>
        </div>
        <Settings className="w-4 h-4 text-text-secondary" />
      </div>

      {/* Main Settings scrollbox */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          
          {/* Section: General */}
          <div className="rounded-2xl bg-bg-secondary/40 border border-bg-tertiary/40 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-bg-tertiary pb-2">
              <Sliders className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-bold text-text-primary uppercase tracking-wide">General Options</h3>
            </div>

            {/* Auto Grouping Toggle */}
            <div className="flex items-center justify-between gap-4 py-1.5">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-text-primary">Auto Tab Grouping</span>
                <span className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">
                  Automatically sort tabs into Chrome groups upon loading.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={autoGroup}
                  onChange={(e) => setAutoGroup(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-bg-tertiary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-text-secondary after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white peer-checked:after:border-transparent" />
              </label>
            </div>

            {/* Inactive Threshold */}
            <div className="flex flex-col gap-2 py-1.5">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-text-primary">Inactivity Monitor</span>
                <span className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">
                  Flag tabs as idle if not visited for this duration (minutes).
                </span>
              </div>
              <select
                value={inactiveThresholdMin}
                onChange={(e) => setInactiveThresholdMin(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-bg-tertiary border border-bg-elevated text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all duration-150"
              >
                <option value="15">15 Minutes</option>
                <option value="30">30 Minutes</option>
                <option value="45">45 Minutes</option>
                <option value="60">60 Minutes</option>
              </select>
            </div>
          </div>

          {/* Section: AI API Credentials */}
          <div className="rounded-2xl bg-bg-secondary/40 border border-bg-tertiary/40 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-bg-tertiary pb-2">
              <Key className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-bold text-text-primary uppercase tracking-wide">Gemini API (AI Features)</h3>
            </div>

            <div className="flex flex-col gap-2 py-1.5">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-text-primary">API Credentials</span>
                <span className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">
                  Provide your personal Google Gemini API key to enable AI-powered features.
                </span>
              </div>
              <input
                type="password"
                placeholder="Paste Gemini API Key..."
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-bg-tertiary border border-bg-elevated text-xs text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent transition-all duration-150"
              />
            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25 transition-all duration-150 shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>

          {/* Factory Reset */}
          <div className="rounded-2xl bg-rose-500/5 border border-rose-500/10 p-4 flex items-center justify-between gap-4 mt-2 shrink-0">
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-rose-400">Factory Reset</span>
              <span className="text-[9.5px] text-text-secondary mt-0.5 leading-relaxed truncate">
                Deletes all custom workspaces and settings.
              </span>
            </div>
            <button
              type="button"
              onClick={handleClearCache}
              className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/20 text-rose-400 text-[10px] font-bold transition-all duration-150 shrink-0"
            >
              Reset Data
            </button>
          </div>

          {/* Info Card */}
          <div className="rounded-2xl bg-bg-secondary/40 border border-bg-tertiary/40 p-4 flex items-start gap-3 shrink-0">
            <Info className="w-4.5 h-4.5 text-text-tertiary shrink-0 mt-0.5" />
            <div className="text-[10px] text-text-secondary leading-relaxed">
              <p className="font-bold text-text-primary mb-1">About ContextFlow</p>
              ContextFlow is local-first, storing tab layouts securely inside your browser's <span className="font-semibold text-text-primary">chrome.storage.local</span> vault.
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
