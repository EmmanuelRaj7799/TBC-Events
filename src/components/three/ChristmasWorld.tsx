import { Component, type ReactNode, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import { AtmosphereAndSky } from './AtmosphereAndSky';
import { ChurchMedallion3D } from './ChurchMedallion3D';
import { RoadToBethlehem3D } from './RoadToBethlehem3D';
import { ChristmasWorldFallback2D } from './ChristmasWorldFallback2D';
import { getWebGLCapabilities } from '../../utils/webgl';

interface ChristmasWorldProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  dragRotationRef: React.MutableRefObject<{ x: number; y: number; vx: number; vy: number; isDragging: boolean }>;
  isLightTheme: boolean;
  paused?: boolean;
}

function StudioEnvironmentRig({ isLightTheme }: { isLightTheme: boolean }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    let disposed = false;
    import('three/examples/jsm/environments/RoomEnvironment.js').then(({ RoomEnvironment }) => {
      if (disposed) return;
      const pmrem = new THREE.PMREMGenerator(gl);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();
    });

    return () => {
      disposed = true;
    };
  }, [gl, scene]);

  const bgHex = isLightTheme ? '#CFE6F7' : '#061433';

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fogExp2 attach="fog" args={[bgHex, isLightTheme ? 0.018 : 0.022]} />
      <hemisphereLight
        args={[
          isLightTheme ? '#FFFFFF' : '#5887D6',
          isLightTheme ? '#86B6DC' : '#040C22',
          isLightTheme ? 1.1 : 0.75,
        ]}
      />
      <directionalLight
        position={[6, 9, 8]}
        intensity={isLightTheme ? 1.8 : 2.1}
        color="#FFE8B0"
      />
      <directionalLight
        position={[-6, 4, -6]}
        intensity={0.9}
        color="#2EC5CE"
      />
    </>
  );
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function ChristmasWorld({
  scrollProgressRef,
  pointerRef,
  dragRotationRef,
  isLightTheme,
  paused = false,
}: ChristmasWorldProps) {
  const caps = getWebGLCapabilities();
  const [contextLost, setContextLost] = useState(false);

  if (!caps.hasWebGL || caps.prefersReducedMotion || contextLost) {
    return (
      <ChristmasWorldFallback2D
        isLightTheme={isLightTheme}
        prefersReducedMotion={caps.prefersReducedMotion}
      />
    );
  }

  return (
    <WebGLErrorBoundary
      fallback={
        <ChristmasWorldFallback2D
          isLightTheme={isLightTheme}
          prefersReducedMotion={caps.prefersReducedMotion}
        />
      }
    >
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        <Canvas
          frameloop={paused ? 'demand' : 'always'}
          dpr={caps.isSoftwareGl ? 1 : caps.isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.25, 5.4], fov: 48, near: 0.1, far: 120 }}
          gl={{
            antialias: !caps.isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.02,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
            gl.domElement.addEventListener('webglcontextrestored', () => {
              setContextLost(false);
            });
          }}
        >
          <StudioEnvironmentRig isLightTheme={isLightTheme} />
          <AtmosphereAndSky
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
            isMobile={caps.isMobile}
            isLightTheme={isLightTheme}
          />
          <ChurchMedallion3D
            dragRotationRef={dragRotationRef}
            scrollProgressRef={scrollProgressRef}
            isSoftwareGl={caps.isSoftwareGl}
            isLightTheme={isLightTheme}
          />
          <RoadToBethlehem3D
            scrollProgressRef={scrollProgressRef}
            isMobile={caps.isMobile}
          />

          {!caps.isSoftwareGl && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={isLightTheme ? 0.35 : 0.55}
                luminanceThreshold={0.95}
                luminanceSmoothing={0.25}
                mipmapBlur
              />
              <ChromaticAberration
                offset={new THREE.Vector2(0.0004, 0.0004)}
                radialModulation={false}
                modulationOffset={0.15}
              />
              <Vignette eskil={false} offset={0.22} darkness={isLightTheme ? 0.22 : 0.52} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
