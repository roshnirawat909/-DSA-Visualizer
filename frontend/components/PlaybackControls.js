import React from 'react';

export default function PlaybackControls({
  currentStep,
  maxStep,
  onStepChange,
  controls,
  downloadJSON,
  recording,
  startRecording,
  stopRecording
}) {
  return (
    <div style={{ marginTop: '1.5rem', background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <label htmlFor="timeline-slider" style={{ display: 'block', marginBottom: '0.75rem', fontWeight: 600, color: '#555' }}>
          Timeline: Step {currentStep + 1} / {maxStep + 1}
        </label>
        <input
          id="timeline-slider"
          type="range"
          min={0}
          max={maxStep}
          value={currentStep}
          onChange={(e) => onStepChange(parseInt(e.target.value, 10))}
          aria-label="Animation timeline scrubber"
          aria-valuemin="0"
          aria-valuemax={maxStep}
          aria-valuenow={currentStep}
          style={{
            width: '100%',
            height: '6px',
            borderRadius: '3px',
            background: '#e0e0e0',
            outline: 'none',
            WebkitAppearance: 'none'
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
        <button 
          onClick={() => controls.reset()} 
          title="Go to first step"
          aria-label="Reset to first step"
        >
          ⏮️ Reset
        </button>
        <button 
          onClick={() => controls.prev()} 
          title="Previous step"
          aria-label="Go to previous step"
        >
          ⬅️ Prev
        </button>
        <button 
          onClick={() => controls.play()} 
          title="Start playback"
          aria-label="Play animation"
        >
          ▶️ Play
        </button>
        <button 
          onClick={() => controls.pause()} 
          title="Pause playback"
          aria-label="Pause animation"
        >
          ⏸️ Pause
        </button>
        <button 
          onClick={() => controls.next()} 
          title="Next step"
          aria-label="Go to next step"
        >
          ➡️ Next
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
        <button 
          onClick={downloadJSON} 
          className="secondary"
          aria-label="Download animation as JSON file"
        >
          📥 Download JSON
        </button>
        {recording ? (
          <button 
            onClick={stopRecording} 
            style={{ background: '#f44', boxShadow: '0 2px 8px rgba(244, 68, 68, 0.3)' }}
            aria-label="Stop recording video"
            aria-live="polite"
          >
            🔴 Stop Recording
          </button>
        ) : (
          <button 
            onClick={startRecording} 
            className="secondary"
            aria-label="Start recording animation as video"
          >
            🎥 Record Video
          </button>
        )}
      </div>

      <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }} role="status">
        {recording && <span>✅ <strong>Recording in progress</strong></span>}
      </div>
    </div>
  );
}
