import React, { useState, useRef, useEffect } from 'react';
import Visualizer from '../components/Visualizer';
import LoginForm from '../components/LoginForm';
import HistoryList from '../components/HistoryList';

import PlaybackControls from '../components/PlaybackControls';
import AuthBar from '../components/AuthBar';
import { useAuth } from '../hooks/useAuth';
import { useAnimation } from '../hooks/useAnimation';

"use client";

export default function Home() {
  const controlsRef = useRef({});
  const [currentStep, setCurrentStep] = useState(0);
  const auth = useAuth();
  if (!auth) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>Loading...</div>;
  }
  const user = auth.user || null;
  const history = auth.history || [];
  const login = auth.login || (() => {});
  const logout = auth.logout || (() => {});
  const saveHistory = auth.saveHistory || (() => {});
  const safeUser = user?.username || 'Guest';
  const {
    algorithm,
    setAlgorithm,
    result,
    setResult,
    loading,
    error,
    recording,
    generate,
    downloadJSON,
    startRecording,
    stopRecording,
    sampleAnimationData
  } = useAnimation(saveHistory);

  // wire up step change callback when controls object is available
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.onStepChange = setCurrentStep;
    }
  }, [controlsRef.current]);




  const handleSelectHistory = (entry) => {
    setAlgorithm(entry.algorithm);
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1>🚀 DSA Visualizer</h1>
        <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem', marginTop: '0.5rem' }}>
          Transform algorithms into beautiful animations
        </p>
      </div>

      {!user ? (
        <LoginForm onLogin={login} />
      ) : (
        <AuthBar user={safeUser} onLogout={logout} />
      )}


      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#fff' }}>
          🤖 AI Animation Prompt (uses NVIDIA Llama):
        </label>
        <textarea
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
          placeholder="e.g. bubble sort array [5,3,8,1] step by step"
          rows={3}
          style={{
            width: '100%',
            padding: '0.75rem',
            border: '2px solid #444',
            borderRadius: '8px',
            background: '#2a2a2a',
            color: '#fff',
            fontSize: '1rem',
            resize: 'vertical',
            fontFamily: 'monospace'
          }}
        />
        <div style={{ marginTop: '0.5rem', textAlign: 'right' }}>
          <button
            onClick={(e) => { e.preventDefault(); generate(algorithm); }}
            disabled={loading || !algorithm.trim()}
            style={{
              padding: '0.75rem 1.5rem',
              background: loading ? '#666' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 'bold'
            }}
          >
            {loading ? '⏳ AI Generating...' : '✨ Generate AI Animation'}
          </button>
          <button
            onClick={() => setResult({ explanation: 'Demo animation', animationData: sampleAnimationData })}
            style={{
              padding: '0.75rem 1rem',
              marginLeft: '0.5rem',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
            disabled={loading}
          >
            Demo
          </button>
        </div>
      </div>



      {loading && <div className="card loading">⏳ Generating your animation...</div>}
      {error && <div className="card error">❌ Error: {error}</div>}

      {result && (
        <div className="card">
          <h2>📋 Algorithm Explanation</h2>
          <pre style={{
            background: '#f5f5f5',
            padding: '1rem',
            borderRadius: '8px',
            overflow: 'auto',
            maxHeight: '200px',
            fontSize: '0.95rem',
            lineHeight: '1.5'
          }}>
            {result.explanation}
          </pre>

          {result.animationData && result.animationData.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h2>🎬 Visualization</h2>
              <div style={{
                background: '#f9f9f9',
                border: '2px solid #e0e0e0',
                borderRadius: '12px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <Visualizer
                  animationData={result.animationData}
                  controls={controlsRef.current}
                />
              </div>
              <PlaybackControls
                currentStep={currentStep}
                maxStep={result.animationData.length - 1}
                onStepChange={(idx) => controlsRef.current.setStep(idx)}
                controls={controlsRef.current}
                downloadJSON={() => downloadJSON(result.animationData)}
                recording={recording}
                startRecording={startRecording}
                stopRecording={stopRecording}
              />
            </div>
          )}

          <div style={{ marginTop: '1.5rem' }}>
            <h3>📊 Animation Data</h3>
            <pre style={{
              background: '#f5f5f5',
              padding: '1rem',
              borderRadius: '8px',
              overflow: 'auto',
              maxHeight: '300px',
              fontSize: '0.9rem'
            }}>
              {JSON.stringify(result.animationData, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}



