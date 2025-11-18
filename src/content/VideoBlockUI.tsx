import React, { useState, useEffect } from 'react';
import { AILikelihood, getVideoReportsSummary, VideoReportsSummary } from '../utils/api';
import { sha256, getHashPrefix } from '../utils/hash';

interface Props {
  videoID: string;
  aiLikelihood: AILikelihood;
  totalReports: number;
}

export const VideoBlockUI: React.FC<Props> = ({ videoID, aiLikelihood, totalReports }) => {
  const [summary, setSummary] = useState<VideoReportsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSummary();
  }, [videoID]);

  async function loadSummary() {
    try {
      const hash = await sha256(videoID);
      const hashPrefix = getHashPrefix(hash);
      const data = await getVideoReportsSummary(hashPrefix);
      setSummary(data);
    } catch (error) {
      console.error('Error loading summary:', error);
    } finally {
      setLoading(false);
    }
  }

  function watchAnyway() {
    const overlay = document.getElementById('aiblocker-overlay');
    if (overlay) {
      overlay.remove();
    }
  }

  function openSettings() {
    chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' });
  }

  const likelihoodColor = {
    low: '#4caf50',
    medium: '#ff9800',
    high: '#ff5722',
    very_high: '#d32f2f',
  };

  const likelihoodLabel = {
    low: 'LOW',
    medium: 'MEDIUM',
    high: 'HIGH',
    very_high: 'VERY HIGH',
  };

  const contentTypeEmojis: Record<string, string> = {
    thumbnail: '🖼️',
    narration: '🎙️',
    script: '📜',
    video: '🎬',
    background_music: '🎵',
    voice_clone: '🗣️',
    deepfake: '👤',
    effects: '✨',
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      height: '100%',
      background: '#000',
      color: '#fff',
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{
        maxWidth: '600px',
        padding: '40px',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>⛔</div>
        <h1 style={{ fontSize: '28px', marginBottom: '10px', fontWeight: 'bold' }}>
          AI CONTENT DETECTED - VIDEO BLOCKED
        </h1>

        <div style={{
          background: '#1a1a1a',
          padding: '20px',
          borderRadius: '8px',
          marginTop: '30px',
          marginBottom: '20px',
        }}>
          <div style={{
            fontSize: '14px',
            color: '#999',
            marginBottom: '15px',
          }}>
            AI Likelihood
          </div>
          <div style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: likelihoodColor[aiLikelihood],
            marginBottom: '15px',
          }}>
            {likelihoodLabel[aiLikelihood]}
          </div>
          <div style={{ fontSize: '14px', color: '#ccc' }}>
            📊 {totalReports} users reported this video
          </div>
        </div>

        {loading && (
          <div style={{ color: '#999', marginTop: '20px' }}>
            Loading report details...
          </div>
        )}

        {!loading && summary && summary.contentTypes.length > 0 && (
          <div style={{
            background: '#1a1a1a',
            padding: '20px',
            borderRadius: '8px',
            marginTop: '20px',
            marginBottom: '20px',
            textAlign: 'left',
          }}>
            <div style={{
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '15px',
            }}>
              Top AI Content Types:
            </div>
            {summary.contentTypes.slice(0, 3).map((ct, idx) => (
              <div key={idx} style={{
                padding: '10px 0',
                borderBottom: idx < 2 ? '1px solid #333' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                  <span style={{ marginRight: '8px', fontSize: '20px' }}>
                    {contentTypeEmojis[ct.type] || '📌'}
                  </span>
                  <span style={{ flex: 1, textTransform: 'capitalize' }}>
                    {ct.type.replace('_', ' ')}
                  </span>
                  <span style={{ color: '#999', fontSize: '14px' }}>
                    {ct.reportCount} {ct.reportCount === 1 ? 'report' : 'reports'}
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#999', marginLeft: '28px' }}>
                  👍 {ct.upvoteCount} · 👎 {ct.downvoteCount} ·
                  Avg confidence: {ct.avgConfidence}%
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '15px',
          marginTop: '30px',
          justifyContent: 'center',
        }}>
          <button
            onClick={watchAnyway}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: 'bold',
              border: '2px solid #fff',
              background: 'transparent',
              color: '#fff',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            ▶️ Watch Anyway
          </button>
          <button
            onClick={openSettings}
            style={{
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: 'bold',
              border: '2px solid #666',
              background: 'transparent',
              color: '#ccc',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            ⚙️ Settings
          </button>
        </div>

        <div style={{
          marginTop: '30px',
          fontSize: '12px',
          color: '#666',
        }}>
          This video has been flagged by the community as AI-generated content.
          <br />
          You can adjust blocking sensitivity in settings.
        </div>
      </div>
    </div>
  );
};
