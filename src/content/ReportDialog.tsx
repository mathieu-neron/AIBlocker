import React, { useState } from 'react';
import { submitReport, ContentType } from '../utils/api';
import { getUserID } from '../utils/storage';

interface Props {
  videoID: string;
  onClose: () => void;
}

const contentTypeEmojis: Record<ContentType, string> = {
  thumbnail: '🖼️',
  narration: '🎙️',
  script: '📜',
  video: '🎬',
  background_music: '🎵',
  voice_clone: '🗣️',
  deepfake: '👤',
  effects: '✨',
};

export const ReportDialog: React.FC<Props> = ({ videoID, onClose }) => {
  const [contentType, setContentType] = useState<ContentType>('narration');
  const [confidence, setConfidence] = useState(75);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit() {
    setSubmitting(true);
    setMessage('');

    try {
      const userID = await getUserID();
      await submitReport(videoID, userID, contentType, confidence, notes || undefined);
      setMessage('✓ Report submitted successfully');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      setMessage('✗ Failed to submit report');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        background: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
        fontFamily: 'Arial, sans-serif',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#1a1a1a',
          color: '#fff',
          padding: '30px',
          borderRadius: '12px',
          maxWidth: '500px',
          width: '90%',
          maxHeight: '90vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0, fontSize: '24px' }}>🚩 Report AI Content</h2>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#999',
              fontSize: '28px',
              cursor: 'pointer',
              padding: '0',
              lineHeight: '1',
            }}
          >
            ×
          </button>
        </div>

        <p style={{ color: '#999', fontSize: '14px', marginBottom: '20px' }}>
          Video ID: <span style={{ color: '#fff', fontFamily: 'monospace' }}>{videoID}</span>
        </p>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold' }}>
            Content Type:
          </label>
          <select
            value={contentType}
            onChange={(e) => setContentType(e.target.value as ContentType)}
            style={{
              width: '100%',
              padding: '10px',
              background: '#2a2a2a',
              color: '#fff',
              border: '1px solid #444',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            <option value="thumbnail">{contentTypeEmojis.thumbnail} AI Thumbnail</option>
            <option value="narration">{contentTypeEmojis.narration} AI Narration</option>
            <option value="script">{contentTypeEmojis.script} AI Script</option>
            <option value="video">{contentTypeEmojis.video} AI Video</option>
            <option value="background_music">{contentTypeEmojis.background_music} AI Background Music</option>
            <option value="voice_clone">{contentTypeEmojis.voice_clone} Voice Clone</option>
            <option value="deepfake">{contentTypeEmojis.deepfake} Deepfake</option>
            <option value="effects">{contentTypeEmojis.effects} AI Effects</option>
          </select>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold' }}>
            Confidence: {confidence}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={confidence}
            onChange={(e) => setConfidence(parseInt(e.target.value))}
            style={{
              width: '100%',
              cursor: 'pointer',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#666', marginTop: '5px' }}>
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 'bold' }}>
            Notes (optional, max 255 chars):
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, 255))}
            placeholder="Explain why you think this is AI-generated..."
            rows={4}
            maxLength={255}
            style={{
              width: '100%',
              padding: '10px',
              background: '#2a2a2a',
              color: '#fff',
              border: '1px solid #444',
              borderRadius: '6px',
              fontSize: '14px',
              resize: 'vertical',
              fontFamily: 'Arial, sans-serif',
            }}
          />
          <div style={{ fontSize: '12px', color: '#666', textAlign: 'right', marginTop: '5px' }}>
            {notes.length}/255
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              flex: 1,
              padding: '12px',
              background: '#ff5722',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.6 : 1,
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
          <button
            onClick={onClose}
            style={{
              padding: '12px 20px',
              background: 'transparent',
              color: '#999',
              border: '1px solid #444',
              borderRadius: '6px',
              fontSize: '16px',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>

        {message && (
          <p
            style={{
              marginTop: '15px',
              padding: '10px',
              background: message.includes('✓') ? '#1b5e20' : '#b71c1c',
              borderRadius: '6px',
              textAlign: 'center',
              fontSize: '14px',
            }}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
};
