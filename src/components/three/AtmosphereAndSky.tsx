import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AtmosphereAndSkyProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  isLightTheme: boolean;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const AURORA_VERTEX = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(pos.x * 0.28 + uTime * 0.45) * 1.4;
    pos.y += cos(pos.x * 0.22 + uTime * 0.35) * 0.65;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURORA_FRAGMENT = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uLightMode;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float wave1 = sin(vUv.x * 6.0 + uTime * 0.35) * 0.14;
    float wave2 = cos(vUv.x * 9.0 - uTime * 0.25) * 0.08;
    float n = noise(vec2(vUv.x * 4.5 + uTime * 0.12, vUv.y * 2.5));
    float band = smoothstep(0.05, 0.48, vUv.y + wave1 + wave2) *
                 (1.0 - smoothstep(0.48, 0.96, vUv.y + wave1 + wave2));
    float curtain = band * (0.45 + 0.55 * n);

    vec3 teal = vec3(0.18, 0.77, 0.81);
    vec3 violet = vec3(0.48, 0.30, 1.0);
    vec3 gold = vec3(1.0, 0.88, 0.54);

    vec3 col = mix(teal, violet, smoothstep(0.2, 0.8, vUv.x + sin(uTime * 0.2) * 0.2));
    col = mix(col, gold, smoothstep(0.65, 1.0, n) * 0.45);

    float edgeFade = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
    float alpha = curtain * edgeFade * mix(0.42, 0.22, uLightMode);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function AtmosphereAndSky({
  pointerRef,
  scrollProgressRef,
  isMobile,
  isLightTheme,
}: AtmosphereAndSkyProps) {
  const starCount = isMobile ? 160 : 380;
  const snowCount = isMobile ? 220 : 520;
  const orbCount = isMobile ? 22 : 48;

  const starsRef = useRef<THREE.InstancedMesh>(null);
  const snowRef = useRef<THREE.Points>(null);
  const orbsRef = useRef<THREE.InstancedMesh>(null);
  const shootingStarRef = useRef<THREE.Mesh>(null);
  const hillsGroupRef = useRef<THREE.Group>(null);
  const godRaysRef = useRef<THREE.Group>(null);

  const spriteTex = useMemo(() => createSoftParticleTexture(), []);
  const starDummy = useMemo(() => new THREE.Object3D(), []);

  const auroraMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uLightMode: { value: isLightTheme ? 1 : 0 },
        },
        vertexShader: AURORA_VERTEX,
        fragmentShader: AURORA_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => {
    auroraMaterial.uniforms.uLightMode.value = isLightTheme ? 1 : 0;
  }, [isLightTheme, auroraMaterial]);

  const starData = useMemo(() => {
    const arr = [];
    for (let i = 0; i < starCount; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 58,
        y: Math.random() * 24 - 4,
        z: -12 - Math.random() * 52,
        baseScale: 0.04 + Math.random() * 0.08,
        speed: 1.2 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, [starCount]);

  const snowData = useMemo(() => {
    const positions = new Float32Array(snowCount * 3);
    const velocities = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = Math.random() * 20 - 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 34 - 8;
      velocities[i * 3] = (Math.random() - 0.5) * 0.35;
      velocities[i * 3 + 1] = -(0.55 + Math.random() * 0.9);
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return { positions, velocities };
  }, [snowCount]);

  const orbData = useMemo(() => {
    const arr = [];
    for (let i = 0; i < orbCount; i++) {
      arr.push({
        x: (Math.random() - 0.5) * 18,
        y: (Math.random() - 0.5) * 10,
        z: -2 - Math.random() * 36,
        radius: 0.04 + Math.random() * 0.06,
        speed: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, [orbCount]);

  const shootingState = useRef({
    nextTrigger: 3.5,
    active: false,
    progress: 0,
    startX: -14,
    startY: 11,
  });

  useEffect(() => {
    return () => {
      spriteTex.dispose();
      auroraMaterial.dispose();
    };
  }, [spriteTex, auroraMaterial]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = scrollProgressRef.current;

    auroraMaterial.uniforms.uTime.value = t;

    // 1. Twinkling 3D stars
    if (starsRef.current) {
      for (let i = 0; i < starCount; i++) {
        const s = starData[i];
        const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        starDummy.position.set(s.x, s.y, s.z);
        starDummy.scale.setScalar(s.baseScale * twinkle * (isLightTheme ? 0.45 : 1));
        starDummy.updateMatrix();
        starsRef.current.setMatrixAt(i, starDummy.matrix);
      }
      starsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Falling 3D snowflakes with cursor/touch repulsion
    if (snowRef.current) {
      const posAttr = snowRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const px = pointerRef.current.x * 8;
      const py = pointerRef.current.y * 5;
      const camZ = state.camera.position.z;

      for (let i = 0; i < snowCount; i++) {
        let x = posAttr.getX(i);
        let y = posAttr.getY(i);
        let z = posAttr.getZ(i);

        const wind = Math.sin(t * 0.6 + y * 0.4) * 0.25;
        x += (snowData.velocities[i * 3] + wind) * dt;
        y += snowData.velocities[i * 3 + 1] * dt;
        z += snowData.velocities[i * 3 + 2] * dt;

        // Cursor repulsion in near camera plane
        const dx = x - px;
        const dy = y - py;
        const distSq = dx * dx + dy * dy;
        if (distSq < 6.2 && distSq > 0.001) {
          const force = (1 - distSq / 6.2) * 3.8 * dt;
          x += (dx / Math.sqrt(distSq)) * force;
          y += (dy / Math.sqrt(distSq)) * force;
        }

        if (y < -8) y = 11;
        if (x > 14) x = -14;
        if (x < -14) x = 14;
        if (z > camZ + 4) z -= 34;
        if (z < camZ - 30) z += 34;

        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }

    // 3. Floating golden light orbs ("fireflies of glory")
    if (orbsRef.current) {
      for (let i = 0; i < orbCount; i++) {
        const o = orbData[i];
        const ox = o.x + Math.sin(t * o.speed + o.phase) * 0.8;
        const oy = o.y + Math.cos(t * o.speed * 1.1 + o.phase) * 0.65;
        const pulse = 0.7 + 0.4 * Math.sin(t * 2.2 + o.phase);
        starDummy.position.set(ox, oy, o.z);
        starDummy.scale.setScalar(o.radius * pulse);
        starDummy.updateMatrix();
        orbsRef.current.setMatrixAt(i, starDummy.matrix);
      }
      orbsRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Shooting star every 8–12 seconds
    if (shootingStarRef.current) {
      const sh = shootingState.current;
      if (!sh.active && t >= sh.nextTrigger) {
        sh.active = true;
        sh.progress = 0;
        sh.startX = -12 + Math.random() * 10;
        sh.startY = 8 + Math.random() * 5;
        sh.nextTrigger = t + 8 + Math.random() * 4;
      }
      if (sh.active) {
        sh.progress += dt * 1.25;
        shootingStarRef.current.visible = true;
        shootingStarRef.current.position.set(
          sh.startX + sh.progress * 24,
          sh.startY - sh.progress * 10,
          -22,
        );
        if (sh.progress >= 1) {
          sh.active = false;
          shootingStarRef.current.visible = false;
        }
      } else {
        shootingStarRef.current.visible = false;
      }
    }

    // 5. Parallax Bethlehem hills & glowing church silhouette along bottom horizon
    if (hillsGroupRef.current) {
      hillsGroupRef.current.position.z = state.camera.position.z - 30 + progress * 3.5;
      hillsGroupRef.current.position.y = -7.2 + progress * 1.1;
    }

    // 6. Soft god-rays pulse
    if (godRaysRef.current) {
      godRaysRef.current.rotation.z = Math.sin(t * 0.15) * 0.04;
      godRaysRef.current.position.z = state.camera.position.z - 18;
    }
  });

  return (
    <>
      {/* Aurora ribbons across the sky */}
      <mesh position={[0, 7.2, -26]} rotation={[0.24, 0, -0.08]} material={auroraMaterial}>
        <planeGeometry args={[54, 14, 48, 12]} />
      </mesh>
      <mesh position={[4, 9.0, -34]} rotation={[0.3, 0.1, 0.06]} material={auroraMaterial}>
        <planeGeometry args={[62, 16, 48, 12]} />
      </mesh>

      {/* Instanced Twinkling Stars */}
      <instancedMesh ref={starsRef} args={[undefined, undefined, starCount]} frustumCulled={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={isLightTheme ? '#FFE08A' : '#FFFFFF'} />
      </instancedMesh>

      {/* Falling 3D Snowflakes */}
      <points ref={snowRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[snowData.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.14 : 0.12}
          map={spriteTex}
          color={isLightTheme ? '#FFFFFF' : '#E2F1FF'}
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Floating Golden Fireflies of Glory */}
      <instancedMesh ref={orbsRef} args={[undefined, undefined, orbCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color="#FFB347" transparent opacity={0.85} />
      </instancedMesh>

      {/* Shooting Star */}
      <mesh ref={shootingStarRef} rotation={[0, 0, -0.39]} visible={false}>
        <boxGeometry args={[2.8, 0.055, 0.055]} />
        <meshBasicMaterial color="#FFE08A" transparent opacity={0.92} />
      </mesh>

      {/* God-Rays beaming down from above */}
      <group ref={godRaysRef} position={[0, 6.5, -18]}>
        {[-0.28, -0.1, 0.08, 0.25].map((angle, i) => (
          <mesh key={i} position={[angle * 10, 0, 0]} rotation={[0, 0, angle]}>
            <planeGeometry args={[2.6, 24]} />
            <meshBasicMaterial
              map={spriteTex}
              color="#FFE08A"
              transparent
              opacity={isLightTheme ? 0.07 : 0.065}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Distant Bethlehem Hills & Glowing Church Silhouette */}
      <group ref={hillsGroupRef} position={[0, -7.2, -30]}>
        {/* Back ridge */}
        <mesh position={[-12, 0.5, -4]} scale={[18, 5, 4]}>
          <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={isLightTheme ? '#86B6DC' : '#040D24'} roughness={0.95} />
        </mesh>
        <mesh position={[11, 0.3, -5]} scale={[20, 5.5, 4]}>
          <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={isLightTheme ? '#7BAED6' : '#05102B'} roughness={0.95} />
        </mesh>
        {/* Front central hill */}
        <mesh position={[0, -0.4, 0]} scale={[24, 4.2, 4]}>
          <sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={isLightTheme ? '#94C2E6' : '#030A1C'} roughness={0.95} />
        </mesh>

        {/* Small Church Chapel on the hill with glowing warm windows */}
        <group position={[4.5, 2.35, 1.4]}>
          {/* Nave */}
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.6, 1.3, 1.2]} />
            <meshStandardMaterial color={isLightTheme ? '#22457A' : '#061433'} roughness={0.85} />
          </mesh>
          {/* Roof */}
          <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.35, 0.85, 4]} />
            <meshStandardMaterial color={isLightTheme ? '#18325C' : '#040D24'} roughness={0.85} />
          </mesh>
          {/* Steeple */}
          <mesh position={[0, 2.25, 0]}>
            <boxGeometry args={[0.42, 0.85, 0.42]} />
            <meshStandardMaterial color={isLightTheme ? '#22457A' : '#061433'} roughness={0.85} />
          </mesh>
          {/* Cross on Steeple */}
          <mesh position={[0, 2.85, 0]}>
            <boxGeometry args={[0.07, 0.38, 0.07]} />
            <meshBasicMaterial color="#FFE08A" />
          </mesh>
          <mesh position={[0, 2.9, 0]}>
            <boxGeometry args={[0.24, 0.07, 0.07]} />
            <meshBasicMaterial color="#FFE08A" />
          </mesh>
          {/* Glowing Amber Windows */}
          {[-0.4, 0.4].map((wx, idx) => (
            <mesh key={idx} position={[wx, 0.72, 0.62]}>
              <planeGeometry args={[0.28, 0.54]} />
              <meshBasicMaterial color="#FFB347" />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}
