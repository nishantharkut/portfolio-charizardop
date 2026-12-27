"use client";

import { motion } from 'framer-motion';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { Environment, PerspectiveCamera, OrbitControls, useGLTF, useAnimations, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import ScrollVelocity from '../ui/ScrollVelocity';
import ErrorBoundary from '../../../components/ErrorBoundary';
import { getHeroData } from '../../../data';
import { useIntersectionModelLoading, useModelPreloading, usePerformanceAwareModelLoading } from '../../../hooks/useIntersectionModelLoading';
import { useLoading } from '../../contexts/LoadingContext';
import * as THREE from 'three';

// Device and Browser Detection Hook
function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState({
    isLowEnd: false,
    isMobile: false,
    supportsWebGL2: false,
    memoryLimit: 4000, // Default to 4GB for SSR
    maxTextureSize: 1024,
    devicePixelRatio: 1 // Default for SSR
  });
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;

    setIsClient(true);

    // Detect mobile devices
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    // Check WebGL support
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const supportsWebGL2 = !!canvas.getContext('webgl2');

    // Get device memory (if available)
    const deviceMemory = (navigator as any).deviceMemory || 4;

    // Detect low-end devices
    const isLowEnd = isMobile && deviceMemory <= 2;

    // Get max texture size
    const maxTextureSize = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 1024;

    setCapabilities({
      isLowEnd,
      isMobile,
      supportsWebGL2,
      memoryLimit: deviceMemory * 1000,
      maxTextureSize: Math.min(maxTextureSize, isLowEnd ? 512 : 2048),
      devicePixelRatio: window.devicePixelRatio || 1
    });
  }, []);

  // Memoize capabilities to prevent unnecessary re-renders
  const memoizedCapabilities = useMemo(() => capabilities, [
    capabilities,
  ]);

  return { capabilities: memoizedCapabilities, isClient };
}

// Performance Monitor Component
function PerformanceController({ onPerformanceChange }: { onPerformanceChange: (settings: any) => void }) {
  return (
    <PerformanceMonitor
      onIncline={(api) => {
        // Performance is good, increase quality
        onPerformanceChange({
          shadows: true,
          antialias: true,
          pixelRatio: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2),
          enableEffects: true
        });
      }}
      onDecline={(api) => {
        // Performance is struggling, reduce quality
        onPerformanceChange({
          shadows: false,
          antialias: false,
          pixelRatio: 1,
          enableEffects: false
        });
      }}
      onFallback={(api) => {
        // Very poor performance, minimal quality
        onPerformanceChange({
          shadows: false,
          antialias: false,
          pixelRatio: 1,
          enableEffects: false
        });
      }}
    />
  );
}

// Optimized Charizard Model Component with LOD and Performance Features
function CharizardModel({ capabilities, performanceSettings, skipEntrance = false, holdEntrance = false, onError, onModelLoaded }: {
  capabilities: any,
  performanceSettings: any,
  /** Start in the final pose, so the model takes over from the still image without jumping */
  skipEntrance?: boolean,
  /** Wait for the intro to clear before flying in, so the entrance is actually seen */
  holdEntrance?: boolean,
  onError?: () => void,
  onModelLoaded?: () => void
}) {
  const group = useRef<THREE.Group>(null!);
  const [modelError, setModelError] = useState(false);

  // Always call useGLTF - let ErrorBoundary handle loading errors
  const gltf = useGLTF('/models/charizard-web.glb');
  const { scene, animations } = gltf;

  // Always call these hooks regardless of error state
  const { actions, names } = useAnimations(animations || [], group);
  const [fitted, setFitted] = useState(false);
  // Per-frame values live in refs: setting state here would re-render React 60+ times a second
  const idleTime = useRef(0);
  const hasEntered = useRef(false);
  const pointer = useRef({ x: 0, y: 0, moved: false });
  const startInPlace = useRef(skipEntrance);
  const [modelReady, setModelReady] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const { gl, size, viewport, camera } = useThree();

  // Note: This component only runs on desktop since mobile uses GIF fallback
  // No mobile detection needed here - this is desktop-only code

  // Reset states when scene changes (for navigation/reload scenarios)
  useEffect(() => {
    if (scene) {
      setFitted(false);
      hasEntered.current = false;
      idleTime.current = 0;

      if (process.env.NODE_ENV === 'development') {
        console.log('Scene loaded - preparing for deterministic setup');
      }
    }
  }, [scene]);

  // Notify when model is loaded and ready (non-blocking)
  useEffect(() => {
    if (scene && !modelReady) {
      // Double-check that the scene actually has renderable geometry
      let hasGeometry = false;
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.geometry) {
          hasGeometry = true;
        }
      });

      if (hasGeometry) {
        if (process.env.NODE_ENV === 'development') {
          console.log('Model loaded with geometry');
        }
        try {
          // Pre-compile shaders in WebGL to eliminate hitch during reveal
          gl.compile(scene, camera);
        } catch {
          // graceful fallback
        }
        setModelReady(true);
        setIsModelLoaded(true);
        onModelLoaded?.();
      } else {
        if (process.env.NODE_ENV === 'development') {
          console.warn('Scene loaded but no geometry found');
        }
      }
    }
  }, [scene, modelReady, onModelLoaded]);

  // No fallback timeout needed - page should load regardless of 3D model

  // Optimize model based on device capabilities
  useEffect(() => {
    if (scene) {
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          // Optimize materials for low-end devices
          if (capabilities.isLowEnd) {
            if (child.material) {
              const material = child.material as THREE.MeshStandardMaterial;
              if (material.map) {
                // Reduce texture resolution on low-end devices
                material.map.minFilter = THREE.LinearFilter;
                material.map.magFilter = THREE.LinearFilter;
                material.map.generateMipmaps = false;
              }
              // Disable expensive material features
              material.roughness = 0.7;
              material.metalness = 0.1;
            }
          }

          // Enable shadows only if performance allows
          if (performanceSettings.shadows) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        }
      });
    }
  }, [scene, capabilities, performanceSettings]);

  // Optimized animation selection
  const selectedAnimation = useMemo(() => {
    if (capabilities.isLowEnd) {
      // Use simpler animation or no animation for low-end devices
      return names.find(n => /idle/i.test(n)) || null;
    }
    return names.find(n => /(fly|idle)/i.test(n)) || names[0];
  }, [names, capabilities]);

  useEffect(() => {
    if (selectedAnimation && actions[selectedAnimation]) {
      const action = actions[selectedAnimation];
      action?.reset().fadeIn(0.5).play();
      // Increase animation speed significantly
      if (action) action.timeScale = 2.0; // 2x speed for much faster animation
    }
    return () => {
      if (selectedAnimation && actions[selectedAnimation]) {
        actions[selectedAnimation]?.fadeOut(0.3);
      }
    };
  }, [actions, selectedAnimation]);

  // The canvas ignores pointer events so the page stays clickable; follow the cursor from the window instead
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.current.moved = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Immediate setup when model is ready - no frame delays
  useEffect(() => {
    if (scene && modelReady && group.current && !fitted) {
      if (process.env.NODE_ENV === 'development') {
        console.log('Immediate Charizard setup for desktop...');
      }

      // ABSOLUTELY FIXED VALUES - NO CALCULATIONS
      const SCALE = 2; // Fits within viewport below navbar
      const START_POSITION = { x: 0, y: 0, z: -60 }; // Centered

      // Apply immediately - no delays, no conditions
      group.current.scale.setScalar(SCALE);
      if (startInPlace.current) {
        group.current.position.set(0, -1.3, 0);
        group.current.rotation.set(0, 0, 0);
        hasEntered.current = true;
      } else {
        group.current.position.set(START_POSITION.x, START_POSITION.y, START_POSITION.z);
        group.current.rotation.set(0, -0.2, 0);
      }

      setFitted(true);
      if (process.env.NODE_ENV === 'development') {
        console.log(`Immediate setup complete - Scale: ${SCALE}, Start: [${START_POSITION.x}, ${START_POSITION.y}, ${START_POSITION.z}]`);
      }
    }
  }, [scene, modelReady, fitted]);

  useFrame((state, rawDelta) => {
    if (!group.current || !scene || !modelReady || !fitted) return;

    // Cap the step so returning to the tab or scrolling back up never causes a jump
    const delta = Math.min(rawDelta, 0.05);
    const { damp } = THREE.MathUtils;
    const model = group.current;
    const BASE_Y = -1.3;

    // Entrance: fly in from the distance. damp() keeps the speed equal on 60, 120 and 144 Hz screens
    if (!hasEntered.current) {
      if (holdEntrance) return;
      model.position.x = damp(model.position.x, 0, 3.7, delta);
      model.position.y = damp(model.position.y, BASE_Y, 3.7, delta);
      model.position.z = damp(model.position.z, 0, 3.7, delta);
      model.rotation.y = damp(model.rotation.y, 0, 3.7, delta);
      if (Math.hypot(model.position.x, model.position.y - BASE_Y, model.position.z) < 0.1) {
        hasEntered.current = true;
      }
      return;
    }

    if (pointer.current.moved) {
      pointer.current.moved = false;
      idleTime.current = 0;
    } else {
      idleTime.current += delta;
    }

    if (idleTime.current > 2) {
      // Gentle oscillation when the cursor is still
      const speed = capabilities.isLowEnd ? 0.5 : 0.8;
      model.rotation.y = damp(model.rotation.y, Math.sin(state.clock.elapsedTime * speed) * 0.3, 1.2, delta);
      model.rotation.x = damp(model.rotation.x, 0, 1.2, delta);
    } else {
      // Turn towards the cursor
      model.rotation.y = damp(model.rotation.y, pointer.current.x * 0.4, 4, delta);
      model.rotation.x = damp(model.rotation.x, pointer.current.y * 0.08, 4, delta);
    }

    const floatAmplitude = capabilities.isLowEnd ? 0.04 : 0.08;
    model.position.y = damp(
      model.position.y,
      BASE_Y + Math.sin(state.clock.elapsedTime * 1.2) * floatAmplitude,
      6,
      delta
    );
  });

  // Remove the safety check interval to prevent re-fitting and zoom inconsistency
  // The model should maintain its scale once properly fitted

  // Don't render anything if there's no scene
  if (!scene) {
    return null;
  }

  return (
    <group ref={group} dispose={null}>
      <primitive object={scene} />
    </group>
  );
}

// Fallback Component for Mobile Devices - Shows Charizard GIF instead of 3D model
function CharizardFallback({ className = '' }: { className?: string }) {
  return (
    <motion.img
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.0, ease: "easeOut" }}
      src="/videos/charizard-flying.webp"
      alt="Charizard Flying"
      className={`w-full h-full object-contain ${className}`}
      style={{ filter: 'brightness(1.1) contrast(1.1) saturate(1.2)' }}
      loading="eager"
      onLoad={() => { if (process.env.NODE_ENV === 'development') console.log('Charizard GIF loaded'); }}
      onError={() => { if (process.env.NODE_ENV === 'development') console.error('Failed to load Charizard GIF'); }}
    />
  );
}

export default function Hero() {
  const heroData = getHeroData();
  const { capabilities, isClient } = useDeviceCapabilities();
  const loadingStrategy = usePerformanceAwareModelLoading();
  const { shouldLoadModel, isModelVisible, heroRef, isIntersecting } = useIntersectionModelLoading({
    threshold: 0.1,
    rootMargin: '50px 0px',
    delay: loadingStrategy === 'immediate' ? 0 : 500,
    enabled: loadingStrategy !== 'disabled' && !capabilities.isMobile
  });

  // Preload model assets
  useModelPreloading();

  // Loading context — signals the global loader when Charizard is ready
  const { setModelLoaded: signalModelReady, isInitialLoading } = useLoading();

  const [performanceSettings, setPerformanceSettings] = useState({
    shadows: false, // Default to false for SSR
    antialias: false,
    pixelRatio: 1,
    enableEffects: false
  });
  const [hasCanvasError, setHasCanvasError] = useState(false);
  const [canvasRetryKey, setCanvasRetryKey] = useState(0);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [forceFallback, setForceFallback] = useState(false);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const MAX_CANVAS_RETRIES = 2;

  const [modelLoaded, setModelLoaded] = useState(false);
  // True when the visitor saw the still image because the model was not ready when the intro ended
  const [posterSeen, setPosterSeen] = useState(false);
  const [canvasContainerReady, setCanvasContainerReady] = useState(false);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isInitialLoading && !modelLoaded) setPosterSeen(true);
  }, [isInitialLoading, modelLoaded]);

  // Cleanup retry timer on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
    };
  }, []);

  // Allow forcing fallback via URL param ?fallback=1 for immediate testing / inspection
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('fallback') === '1' || params.get('fallback') === 'true') {
        setForceFallback(true);
        signalModelReady(true);
      }
    }
  }, [signalModelReady]);

  const handleCanvasError = useCallback((error?: unknown) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Canvas ErrorBoundary caught error:', error);
    }
    // Always unblock global loading screen immediately
    signalModelReady(true);

    if (retryAttempt < MAX_CANVAS_RETRIES) {
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
      // Wait 1.8s then silently attempt re-mounting canvas
      retryTimeoutRef.current = setTimeout(() => {
        setRetryAttempt((prev) => prev + 1);
        setCanvasRetryKey((prev) => prev + 1);
      }, 1800);
    } else {
      setHasCanvasError(true);
    }
  }, [retryAttempt, signalModelReady]);

  // Defer Canvas mount until container is in the DOM to avoid R3F addEventListener(null) and insertBefore reconciliation errors
  useEffect(() => {
    if (!canvasContainerRef.current || hasCanvasError || forceFallback) return;
    const id = requestAnimationFrame(() => setCanvasContainerReady(true));
    return () => cancelAnimationFrame(id);
  }, [hasCanvasError, forceFallback]);



  // Update performance settings once client is ready
  useEffect(() => {
    if (isClient) {
      setPerformanceSettings({
        shadows: !capabilities.isLowEnd,
        antialias: !capabilities.isLowEnd,
        pixelRatio: capabilities.isLowEnd ? 1 : Math.min(capabilities.devicePixelRatio || 1, 2),
        enableEffects: !capabilities.isLowEnd
      });
    }
  }, [isClient, capabilities.isLowEnd]);

  // Show GIF fallback for mobile devices - only after client is ready and capabilities are determined
  if (isClient && capabilities.isMobile) {
    return (
      <section className="relative w-full min-h-[100svh] overflow-hidden">
        <div className="relative z-10 min-h-[100svh] flex items-center pt-16 pb-8 sm:pt-20 sm:pb-10">
          <div className="max-w-7xl w-full mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1 lg:gap-12 items-center">
              {/* Content - improved mobile hierarchy and spacing */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="flex flex-col justify-center h-full lg:col-span-7 order-2 lg:order-1 max-w-2xl mx-auto lg:mx-0 text-center lg:text-left"
              >
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight mb-4 sm:mb-5" style={{ fontFamily: 'var(--font-sora), system-ui, sans-serif' }}>
                  <span className="block text-gradient-fire">{heroData.name}</span>
                </h1>
                <p className="text-sm sm:text-base leading-relaxed mb-4 sm:mb-5 font-light max-w-lg mx-auto lg:mx-0" style={{ color: 'var(--color-text-secondary)' }}>
                  {heroData.tagline}
                </p>
                {/* Location - bordered like desktop */}
                <div className="flex items-center gap-2 mb-6 sm:mb-8 justify-center lg:justify-start px-4 py-1.5 border border-current rounded-sm w-fit mx-auto lg:mx-0" style={{ color: 'var(--color-text-secondary)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-accent)' }}>
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span className="text-xs sm:text-sm font-medium">{heroData.location}</span>
                </div>
                <div className="flex flex-row flex-wrap gap-2 sm:gap-3 justify-center lg:justify-start max-w-md mx-auto lg:mx-0">
                  {/* Secondary CTA - minimal neubrutalism (matches desktop & rest of project) */}
                  <a
                    href={heroData.cta.secondary.href}
                    className="px-3 py-2 text-xs font-medium text-center sm:px-4 sm:py-2.5 sm:text-sm border-2 transition-all duration-300 neubrutalism-button rounded-lg sm:rounded-xl"
                    style={{
                      backgroundColor: 'var(--color-surface-elevated)',
                      borderColor: 'var(--color-accent)',
                      color: 'var(--color-text)',
                      boxShadow: '2px 2px 0px 0px var(--shadow-neubrutalism)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0px 0px 0px 0px var(--shadow-neubrutalism-hover)';
                      e.currentTarget.style.transform = 'translate(2px, 2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '2px 2px 0px 0px var(--shadow-neubrutalism)';
                      e.currentTarget.style.transform = 'translate(0px, 0px)';
                    }}
                  >
                    {heroData.cta.secondary.text}
                  </a>

                  {/* Primary CTA - minimal neubrutalism */}
                  <a
                    href={heroData.cta.primary.href}
                    className="px-3 py-2 text-xs font-semibold text-center sm:px-4 sm:py-2.5 sm:text-sm border-2 transition-all duration-300 neubrutalism-button rounded-lg sm:rounded-xl"
                    style={{
                      backgroundColor: 'var(--color-accent)',
                      borderColor: 'var(--color-text)',
                      color: 'var(--color-button-text)',
                      boxShadow: '2px 2px 0px 0px var(--shadow-neubrutalism)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0px 0px 0px 0px var(--shadow-neubrutalism-hover)';
                      e.currentTarget.style.transform = 'translate(2px, 2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '2px 2px 0px 0px var(--shadow-neubrutalism)';
                      e.currentTarget.style.transform = 'translate(0px, 0px)';
                    }}
                  >
                    {heroData.cta.primary.text}
                  </a>
                </div>
              </motion.div>

              {/* RIGHT SIDE - Fallback Visual: row height = GIF height so text sits right below (GIF stays high, not pulled down) */}
              <div className="relative h-auto lg:h-full lg:col-span-5 flex items-center justify-center pointer-events-none order-1 lg:order-2">
                <div className="w-full max-w-[380px] sm:max-w-[440px] lg:h-full flex items-center justify-center">
                  <CharizardFallback className="scale-[1.44] sm:scale-[1.5]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Announcement Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="banner-container"
        >
          {/* Desktop & Tablet - Static Text */}
          <div className="hidden md:flex text-center py-2 px-4 text-sm font-medium tracking-wide min-h-[36px] items-center justify-center">
            {heroData.announcement.text}
          </div>

          {/* Mobile - Animated Scrolling Text (seamless marquee) */}
          <div className="md:hidden banner-scroll-container py-2.5 min-h-[40px] flex items-center overflow-hidden">
            <motion.div
              className="flex whitespace-nowrap"
              initial={{ x: 0 }}
              animate={{ x: '-50%' }}
              transition={{
                duration: 28,
                ease: "linear",
                repeat: Infinity,
                repeatType: "loop",
                delay: 1
              }}
              style={{ willChange: 'transform', width: 'max-content' }}
            >
              {[...Array(2)].map((_, copyIndex) => (
                <div key={copyIndex} className="flex flex-shrink-0 items-center px-8 py-1">
                  <span className="text-xs font-medium tracking-wide whitespace-nowrap">{heroData.announcement.text}</span>
                  <span className="mx-6 text-xs opacity-60">•</span>
                  <span className="text-xs font-medium tracking-wide whitespace-nowrap">{heroData.announcement.text}</span>
                  <span className="mx-6 text-xs opacity-60">•</span>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section ref={heroRef} className="relative w-full h-screen overflow-hidden">


      {/* Optimized 3D Canvas with Performance Monitoring — mount only after container is in DOM to avoid R3F ref/null errors */}
      <div ref={canvasContainerRef} className="absolute inset-0 pointer-events-none">
        {!hasCanvasError && !forceFallback && canvasContainerReady ? (
          <ErrorBoundary
            key={`hero-canvas-boundary-${canvasRetryKey}`}
            onError={handleCanvasError}
            fallback={
              <div className="absolute inset-0 pointer-events-none flex justify-center">
                <div
                  style={{
                    position: 'absolute',
                    top: 'clamp(90px, 12vh, 115px)',
                    width: 'clamp(760px, 71vw, 1030px)',
                    height: 'clamp(430px, 64vh, 580px)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'center',
                  }}
                >
                  <CharizardFallback className="w-full h-full object-contain drop-shadow-[0_16px_40px_rgba(255,120,40,0.32)]" />
                </div>
              </div>
            }
          >
            <Canvas
              key={`hero-canvas-${canvasRetryKey}`}
              shadows={performanceSettings.shadows}
              gl={{
                antialias: performanceSettings.antialias,
                alpha: true,
                powerPreference: "high-performance",
                failIfMajorPerformanceCaveat: false
              }}
              dpr={[1, performanceSettings.pixelRatio]}
              className="!bg-transparent w-full h-full"
              style={{ pointerEvents: 'none', touchAction: 'none' }}
              onWheel={(e) => e.preventDefault()}
              onScroll={(e) => e.preventDefault()}
              frameloop={isIntersecting ? 'always' : 'never'} // Stop drawing once the hero is scrolled away
              onCreated={({ gl }) => {
                // Handle WebGL context loss
                const canvas = gl.domElement;
                canvas.addEventListener('webglcontextlost', (e) => {
                  if (process.env.NODE_ENV === 'development') {
                    console.warn('WebGL context lost, switching to fallback');
                  }
                  e.preventDefault();
                  handleCanvasError(new Error('WebGL context lost'));
                });
              }}
            >
              <AdaptiveDpr pixelated />
              <PerformanceController onPerformanceChange={setPerformanceSettings} />

              <PerspectiveCamera
                makeDefault
                position={[0, 0, 12]}
                fov={45}
                near={0.1}
                far={1000}
              />

              {/* Adaptive Lighting */}
              <ambientLight intensity={capabilities.isLowEnd ? 0.8 : 0.6} />
              {!capabilities.isLowEnd && (
                <>
                  <directionalLight
                    position={[10, 10, 5]}
                    castShadow={performanceSettings.shadows}
                    intensity={1}
                    shadow-mapSize-width={capabilities.isLowEnd ? 512 : 1024}
                    shadow-mapSize-height={capabilities.isLowEnd ? 512 : 1024}
                  />
                  <spotLight
                    position={[5, 5, 5]}
                    angle={0.3}
                    penumbra={1}
                    intensity={0.3}
                    color="#c96f2e"
                  />
                </>
              )}

              {shouldLoadModel && isModelVisible && (
                <CharizardModel
                  skipEntrance={posterSeen}
                  holdEntrance={isInitialLoading}
                  capabilities={capabilities}
                  performanceSettings={performanceSettings}
                  onError={() => handleCanvasError(new Error('Model load error'))}
                  onModelLoaded={() => {
                    setModelLoaded(true);
                    signalModelReady(true); // ← dismiss global loader
                  }}
                />
              )}

              <Environment files="/environments/venice_sunset_1k.hdr" />

              {performanceSettings.enableEffects && (
                <EffectComposer>
                  <Bloom
                    intensity={capabilities.isLowEnd ? 0.1 : 0.2}
                    mipmapBlur
                    luminanceThreshold={0.9}
                    radius={0.3}
                  />
                </EffectComposer>
              )}

              <OrbitControls
                enablePan={false}
                enableZoom={false}
                enableRotate={false}
                enableDamping={false}
              />
            </Canvas>
          </ErrorBoundary>
        ) : (hasCanvasError || forceFallback) ? (
          <div key="hero-canvas-fallback" className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="absolute inset-0 pointer-events-none flex justify-center">
              <div
                style={{
                  position: 'absolute',
                  top: 'clamp(90px, 12vh, 115px)',
                  width: 'clamp(760px, 71vw, 1030px)',
                  height: 'clamp(430px, 64vh, 580px)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                }}
              >
                <CharizardFallback className="w-full h-full object-contain drop-shadow-[0_16px_40px_rgba(255,120,40,0.32)]" />
              </div>
            </div>
          </div>
        ) : null}
        {/* Still image shown until the 3D model is ready, so the hero is never empty */}
        <img
          src="/images/charizard-hero.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="hero-poster"
          data-hidden={modelLoaded || hasCanvasError || forceFallback}
        />

        {/* Ambient glow behind model - centered */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 opacity-30 [mask-image:radial-gradient(circle,black,transparent_70%)] bg-[radial-gradient(circle,rgba(255,140,40,0.4),transparent_60%)]" />
      </div>

      {/* Text content - positioned higher so less gap below 3D model (desktop) */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 'clamp(80px, 18vh, 140px)' }}>
        {/* Container */}
        <div className="max-w-7xl w-full mx-auto px-4">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="flex flex-col items-center justify-center max-w-3xl"
            >
              {/* Name - HUGE (desktop: original sizes) */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-[80px] font-bold leading-none tracking-tight mb-2" style={{ color: 'var(--color-text)', fontFamily: 'var(--font-sora), system-ui, sans-serif' }}>
                {heroData.name}
              </h1>

              {/* Tagline */}
              <p className="text-sm md:text-lg leading-relaxed mb-3 max-w-xl px-4" style={{ color: 'var(--color-text-secondary)' }}>
                {heroData.tagline}
              </p>

              {/* Location - bordered box */}
              <div className="flex items-center gap-1.5 mb-4 px-4 py-1.5 border border-current rounded-sm" style={{ color: 'var(--color-text-muted)' }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ color: 'var(--color-accent)' }}
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span className="text-xs sm:text-sm font-medium">{heroData.location}</span>
              </div>

              {/* CTAs - compact, responsive */}
              <div className="flex flex-row gap-2 sm:gap-3 justify-center">
                <a
                  href={heroData.cta.secondary.href}
                  className="px-3 py-1.5 text-xs font-medium text-center sm:px-4 sm:py-2 md:px-5 md:py-2 border-2 transition-all duration-300 neubrutalism-button"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-accent)',
                    color: 'var(--color-text)',
                    boxShadow: '2px 2px 0px 0px var(--shadow-neubrutalism)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0px 0px 0px 0px var(--shadow-neubrutalism-hover)';
                    e.currentTarget.style.transform = 'translate(2px, 2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '2px 2px 0px 0px var(--shadow-neubrutalism)';
                    e.currentTarget.style.transform = 'translate(0px, 0px)';
                  }}
                >
                  {heroData.cta.secondary.text}
                </a>

                <a
                  href={heroData.cta.primary.href}
                  className="px-3 py-1.5 text-xs font-semibold text-center sm:px-4 sm:py-2 md:px-5 md:py-2 border-2 transition-all duration-300 neubrutalism-button"
                  style={{
                    backgroundColor: 'var(--color-accent)',
                    borderColor: 'var(--color-text)',
                    color: 'var(--color-button-text)',
                    boxShadow: '2px 2px 0px 0px var(--shadow-neubrutalism)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0px 0px 0px 0px var(--shadow-neubrutalism-hover)';
                    e.currentTarget.style.transform = 'translate(2px, 2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '2px 2px 0px 0px var(--shadow-neubrutalism)';
                    e.currentTarget.style.transform = 'translate(0px, 0px)';
                  }}
                >
                  {heroData.cta.primary.text}
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Internship Announcement Strip - Static for Desktop, Animated for Mobile */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.2 }}
        className="banner-container"
      >
        {/* Desktop & Tablet - Static Text */}
        <div className="hidden md:flex text-center py-2 px-4 text-sm font-medium tracking-wide items-center justify-center">
          {heroData.announcement.text}
        </div>

        {/* Mobile - Animated Scrolling Text (marquee: duplicate content, animate -50% for seamless loop) */}
        <div className="md:hidden banner-scroll-container py-2 flex items-center overflow-hidden relative">
          <motion.div
            className="flex whitespace-nowrap"
            initial={{ x: 0 }}
            animate={{ x: '-50%' }}
            transition={{
              duration: 28,
              ease: "linear",
              repeat: Infinity,
              repeatType: "loop"
            }}
            style={{
              willChange: 'transform',
              width: 'max-content'
            }}
          >
            {[...Array(2)].map((_, copyIndex) => (
              <div key={copyIndex} className="flex flex-shrink-0 items-center">
                <span className="text-xs font-medium tracking-wide whitespace-nowrap px-6">
                  {heroData.announcement.text}
                </span>
                <span className="mx-4 text-xs opacity-60">•</span>
                <span className="text-xs font-medium tracking-wide whitespace-nowrap px-6">
                  {heroData.announcement.text}
                </span>
                <span className="mx-4 text-xs opacity-60">•</span>
              </div>
            ))}
          </motion.div>
        </div>

      </motion.div>
    </section>
  );
}
