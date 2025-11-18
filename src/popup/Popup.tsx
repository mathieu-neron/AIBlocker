import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { getSettings, updateSettings } from '../utils/storage';
import './popup.css';

export const Popup = () => {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const s = await getSettings();
    setSettings(s);
  }

  async function handleToggle(key: string) {
    if (!settings) return;

    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    await updateSettings(newSettings);
  }

  async function handleSensitivityChange(sensitivity: string) {
    if (!settings) return;

    const newSettings = { ...settings, sensitivity };
    setSettings(newSettings);
    await updateSettings(newSettings);
  }

  if (!settings) {
    return <div className="popup">Loading...</div>;
  }

  return (
    <div className="popup">
      <div className="header">
        <h1>🤖 AI Content Blocker</h1>
      </div>

      <div className="section">
        <h2>Settings</h2>

        <label className="setting">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={() => handleToggle('enabled')}
          />
          <span>Enable AI Blocker</span>
        </label>

        <label className="setting">
          <input
            type="checkbox"
            checked={settings.hideAIContent}
            onChange={() => handleToggle('hideAIContent')}
            disabled={!settings.enabled}
          />
          <span>Hide AI Content</span>
        </label>

        <div className="setting">
          <label>Blocking Sensitivity:</label>
          <select
            value={settings.sensitivity}
            onChange={(e) => handleSensitivityChange(e.target.value)}
            disabled={!settings.enabled}
          >
            <option value="strict">Strict (Block MEDIUM+)</option>
            <option value="normal">Normal (Block HIGH+)</option>
            <option value="permissive">Permissive (Block VERY HIGH only)</option>
            <option value="disabled">Disabled (Warnings only)</option>
          </select>
        </div>
      </div>

      <div className="section">
        <h2>ℹ️ About</h2>
        <p className="info">
          To report AI content in a video, click the <strong>🤖 Report AI</strong> button next to the like/dislike buttons on the YouTube video page.
        </p>
      </div>
    </div>
  );
};

// Render the popup
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}
