import { useState, useRef } from 'react';
import { generateAnimation, postHistory } from '../services/api';

export function useAnimation(saveHistory) {
  const [algorithm, setAlgorithm] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const sampleAnimationData = [
    {
      overlay: 'Initial array',
      objects: [
        { id: 'a0', type: 'box', x: -2, y: 0, z: 0, color: '#ff5555', label: '5' },
        { id: 'a1', type: 'box', x: -1, y: 0, z: 0, color: '#55ff55', label: '3' },
        { id: 'a2', type: 'box', x: 0, y: 0, z: 0, color: '#5555ff', label: '8' },
        { id: 'ptr', type: 'sphere', x: -2, y: 0.75, z: 0, color: '#ffff00', size: 0.3 }
      ]
    },
    {
      overlay: 'Swap a0 and a1',
      objects: [
        { id: 'a0', type: 'box', x: -1, y: 0, z: 0, color: '#ff5555', label: '5' },
        { id: 'a1', type: 'box', x: -2, y: 0, z: 0, color: '#55ff55', label: '3' },
        { id: 'a2', type: 'box', x: 0, y: 0, z: 0, color: '#5555ff', label: '8' },
        { id: 'ptr', type: 'sphere', x: -1, y: 0.75, z: 0, color: '#ffff00', size: 0.3 }
      ]
    }
  ];

  const generate = async (text) => {
    setLoading(true);
    setError(null);
    try {
      const res = await generateAnimation(text);
      setResult(res);
      if (saveHistory) saveHistory({ algorithm: text, result: res, timestamp: Date.now() });
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadJSON = (data) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'animation.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const startRecording = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const stream = canvas.captureStream(30); // 30 fps
    const options = { mimeType: 'video/webm;codecs=vp9' };
    const mediaRecorder = new MediaRecorder(stream, options);
    mediaRecorderRef.current = mediaRecorder;
    recordedChunksRef.current = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        recordedChunksRef.current.push(e.data);
      }
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'animation.webm';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    };

    mediaRecorder.start();
    setRecording(true);
  };

  const stopRecording = () => {
    const mediaRecorder = mediaRecorderRef.current;
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setRecording(false);
    }
  };

  return {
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
  };
}
