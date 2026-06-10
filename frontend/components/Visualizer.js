import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils';

// utility to create mesh by type
function createMesh(desc) {
  let geom;
  switch (desc.type) {
    case 'sphere':
      geom = new THREE.SphereGeometry(desc.size || 0.5, 16, 16);
      break;
    case 'arrow':
      // simple arrow using Cylinder + Cone
      const shaftHeight = desc.size || 1;
      const shaftRadius = (desc.size || 1) * 0.1;
      const headHeight = shaftHeight * 0.3;
      const headRadius = shaftRadius * 2;
      const shaftGeom = new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftHeight, 8);
      const headGeom = new THREE.ConeGeometry(headRadius, headHeight, 8);
      shaftGeom.translate(0, shaftHeight/2 - headHeight/2, 0);
      headGeom.translate(0, shaftHeight - headHeight/2, 0);
      geom = THREE.BufferGeometryUtils.mergeBufferGeometries([shaftGeom, headGeom]);
      break;
    case 'box':
    default:
      geom = new THREE.BoxGeometry(desc.size || 1, desc.size || 1, desc.size || 1);
  }
  const mat = new THREE.MeshBasicMaterial({ color: desc.color || 0xffffff, transparent: true });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(desc.x || 0, desc.y || 0, desc.z || 0);
  mesh.userData.id = desc.id;
  return mesh;
}

export default function Visualizer({ animationData, controls }) {
  const mountRef = useRef(null);
  const overlayRef = useRef(null);
  const [rendererData, setRendererData] = useState({});
  const [play, setPlay] = useState(true);
  const intervalRef = useRef(null);

  // expose control callbacks
  useEffect(() => {
    if (controls) {
      controls.play = () => setPlay(true);
      controls.pause = () => setPlay(false);
      controls.next = () => advanceStep(1);
      controls.prev = () => advanceStep(-1);
      controls.reset = () => setCurrentStep(0);
      controls.setStep = (idx) => setCurrentStep(idx);
    }
  }, [controls]);

  const currentStepRef = useRef(0);
  const advanceStep = (delta) => {
    const len = animationData ? animationData.length : 0;
    if (len === 0) return;
    currentStepRef.current = (currentStepRef.current + delta + len) % len;
  };

  const setCurrentStep = (index) => {
    const len = animationData ? animationData.length : 0;
    if (len === 0) return;
    currentStepRef.current = ((index % len) + len) % len;
  };

  useEffect(() => {
    if (!animationData || animationData.length === 0) return;
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    mountRef.current.appendChild(renderer.domElement);

    const objectMap = new Map();

    const applyDesc = (mesh, desc) => {
      mesh.position.set(desc.x || 0, desc.y || 0, desc.z || 0);
      if (desc.rotation) mesh.rotation.set(
        (desc.rotation.x || 0) * (Math.PI/180),
        (desc.rotation.y || 0) * (Math.PI/180),
        (desc.rotation.z || 0) * (Math.PI/180)
      );
      if (desc.color) mesh.material.color.set(desc.color);
      if (desc.size) mesh.scale.set(desc.size, desc.size, desc.size);
      if (desc.opacity !== undefined) mesh.material.opacity = desc.opacity;
      if (desc.visible === false) mesh.visible = false;
    };

    const animate = () => {
      if (play) {
        const idx = currentStepRef.current;
        const step = animationData[idx];
        if (step) {
          if (overlayRef.current) overlayRef.current.textContent = step.overlay || '';
          if (typeof controls.onStepChange === 'function') {
            controls.onStepChange(idx);
          }

          const objs = step.objects || [];
          objs.forEach((desc) => {
            let mesh = objectMap.get(desc.id);
            if (!mesh) {
              mesh = createMesh(desc);
              mesh.material.transparent = true;
              objectMap.set(desc.id, mesh);
              scene.add(mesh);
              if (desc.label) {
                const sprite = makeTextSprite(desc.label);
                sprite.position.set(desc.x || 0, (desc.y || 0) + 0.6, desc.z || 0);
                mesh.add(sprite);
              }
            }
            applyDesc(mesh, desc);
          });

          // handle disappearing objects
          objectMap.forEach((mesh, id) => {
            if (!objs.find(o => o.id === id)) {
              if (step.transition) {
                mesh.material.opacity -= 0.02;
                if (mesh.material.opacity <= 0) {
                  scene.remove(mesh);
                  objectMap.delete(id);
                }
              } else {
                scene.remove(mesh);
                objectMap.delete(id);
              }
            }
          });

          if (play) currentStepRef.current = (currentStepRef.current + 1) % animationData.length;
        }
      }
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();

    return () => {
      mountRef.current.removeChild(renderer.domElement);
    };
  }, [animationData, play]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '400px' }}>
      <div
        ref={overlayRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          color: 'white',
          background: 'rgba(0,0,0,0.5)',
          padding: '4px',
          pointerEvents: 'none'
        }}
      />
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

// ... rest of file unchanged (createMesh, makeTextSprite)

// helper for text sprite labels
function makeTextSprite(message, parameters = {}) {
  const fontface = parameters.fontface || 'Arial';
  const fontsize = parameters.fontsize || 24;
  const borderThickness = parameters.borderThickness || 4;
  const borderColor = parameters.borderColor || { r:0, g:0, b:0, a:1.0 };
  const backgroundColor = parameters.backgroundColor || { r:255, g:255, b:255, a:1.0 };

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  context.font = fontsize + 'px ' + fontface;

  // get size data (height depends only on font size)
  const metrics = context.measureText(message);
  const textWidth = metrics.width;

  // background
  context.fillStyle = `rgba(${backgroundColor.r},${backgroundColor.g},${backgroundColor.b},${backgroundColor.a})`;
  context.fillRect(borderThickness/2, borderThickness/2, textWidth + borderThickness, fontsize * 1.4 + borderThickness);

  // text
  context.fillStyle = 'rgba(0, 0, 0, 1.0)';
  context.fillText(message, borderThickness, fontsize + borderThickness);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(1, 0.5, 1);
  return sprite;
}
