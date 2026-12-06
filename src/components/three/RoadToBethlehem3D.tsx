import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoadToBethlehem3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isMobile: boolean;
}

export function RoadToBethlehem3D({
  scrollProgressRef,
  isMobile,
}: RoadToBethlehem3DProps) {
  const starWalkerRef = useRef<THREE.Group>(null);
  const christmasClimaxRef = useRef<THREE.Group>(null);
  const fireworksRef = useRef<THREE.Points>(null);

  // Winding golden path through Z space
  const { curve, tubeGeo } = useMemo(() => {
    const points = [
      new THREE.Vector3(0, -2.4, -6),
      new THREE.Vector3(-2.6, -1.6, -11),
      new THREE.Vector3(2.4, -0.9, -16),
      new THREE.Vector3(-2.2, -0.4, -21),
      new THREE.Vector3(2.0, 0.1, -26),
      new THREE.Vector3(0, 0.4, -31),
      new THREE.Vector3(-1.8, 0.7, -36),
      new THREE.Vector3(0, 0.85, -42),
    ];
    const c = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(c, 160, 0.055, 10, false);
    return { curve: c, tubeGeo: geo };
  }, []);

  // Fireworks burst particle buffers for New Year 2027 finale
  const fwCount = isMobile ? 160 : 320;
  const fwData = useMemo(() => {
    const positions = new Float32Array(fwCount * 3);
    const dirs = new Float32Array(fwCount * 3);
    const colors = new Float32Array(fwCount * 3);
    const palette = [
      new THREE.Color('#FFE08A'),
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#C8102E'),
      new THREE.Color('#2EC5CE'),
    ];
    for (let i = 0; i < fwCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.2 + Math.random() * 2.4;
      dirs[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      dirs[i * 3 + 1] = Math.cos(phi) * speed;
      dirs[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions, dirs, colors };
  }, [fwCount]);

  const pointVec = useMemo(() => new THREE.Vector3(), []);
  const lookTargetVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = scrollProgressRef.current;

    // Blend smoothly from Hero framing (showing full Medallion cleanly) into the Road to Bethlehem flight
    const journeyBlend = THREE.MathUtils.smoothstep(progress, 0.0, 0.14);
    const camT = THREE.MathUtils.clamp(progress, 0, 1);
    curve.getPointAt(camT, pointVec);

    const targetCamZ = THREE.MathUtils.lerp(5.4, 4.5 - progress * 44, journeyBlend);
    const targetCamX = THREE.MathUtils.lerp(0, pointVec.x * 0.35, journeyBlend);
    const targetCamY = THREE.MathUtils.lerp(0.25, pointVec.y + 0.8, journeyBlend);

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetCamX, 5, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetCamY, 5, dt);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetCamZ, 5, dt);

    lookTargetVec.set(
      THREE.MathUtils.lerp(0, pointVec.x * 0.25, journeyBlend),
      THREE.MathUtils.lerp(0.18, pointVec.y + 0.15, journeyBlend),
      THREE.MathUtils.lerp(0, targetCamZ - 7.5, journeyBlend),
    );
    state.camera.lookAt(lookTargetVec);

    // Tiny 3D Star travelling along the golden path
    if (starWalkerRef.current) {
      const starT = THREE.MathUtils.clamp(progress * 0.96 + 0.02, 0, 1);
      curve.getPointAt(starT, pointVec);
      starWalkerRef.current.position.copy(pointVec);
      starWalkerRef.current.position.y += 0.25 + Math.sin(t * 3) * 0.08;
      starWalkerRef.current.rotation.y = t * 1.8;
    }

    // Christmas Day Climax Nativity gentle radiance
    if (christmasClimaxRef.current) {
      christmasClimaxRef.current.rotation.y = Math.sin(t * 0.4) * 0.08;
    }

    // 3D Fireworks burst loop in New Year section
    if (fireworksRef.current) {
      const cycle = (t * 0.55) % 1;
      const spread = Math.sin(cycle * Math.PI * 0.5) * 3.4;
      const gravity = cycle * cycle * 1.1;
      const posAttr = fireworksRef.current.geometry.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < fwCount; i++) {
        posAttr.setXYZ(
          i,
          fwData.dirs[i * 3] * spread,
          fwData.dirs[i * 3 + 1] * spread - gravity,
          fwData.dirs[i * 3 + 2] * spread,
        );
      }
      posAttr.needsUpdate = true;
      const mat = fireworksRef.current.material as THREE.PointsMaterial;
      mat.opacity = Math.max(0, 1 - cycle * 0.95);
    }
  });

  return (
    <group>
      {/* Glowing Golden Road to Bethlehem */}
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color="#D4AF37"
          emissive="#FFB347"
          emissiveIntensity={0.85}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Travelling 3D Progress Star */}
      <group ref={starWalkerRef}>
        <mesh>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#FFE08A"
            emissive="#FFE08A"
            emissiveIntensity={1.6}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        <pointLight color="#FFE08A" intensity={2.2} distance={5} />
      </group>

      {/* 3D Nativity / Manger Silhouette under Star of Bethlehem (Christmas Day Climax) */}
      <group ref={christmasClimaxRef} position={[0, -0.35, -31]}>
        {/* Stable wooden posts */}
        <mesh position={[-0.95, 0.75, 0]}>
          <boxGeometry args={[0.12, 1.5, 0.12]} />
          <meshStandardMaterial color="#5C3A21" roughness={0.9} />
        </mesh>
        <mesh position={[0.95, 0.75, 0]}>
          <boxGeometry args={[0.12, 1.5, 0.12]} />
          <meshStandardMaterial color="#5C3A21" roughness={0.9} />
        </mesh>
        {/* Pitched roof beams */}
        <mesh position={[-0.52, 1.65, 0]} rotation={[0, 0, 0.58]}>
          <boxGeometry args={[1.3, 0.12, 1.1]} />
          <meshStandardMaterial color="#784C2A" roughness={0.88} />
        </mesh>
        <mesh position={[0.52, 1.65, 0]} rotation={[0, 0, -0.58]}>
          <boxGeometry args={[1.3, 0.12, 1.1]} />
          <meshStandardMaterial color="#784C2A" roughness={0.88} />
        </mesh>
        {/* Glowing Manger cradle */}
        <mesh position={[0, 0.28, 0.1]}>
          <boxGeometry args={[0.7, 0.32, 0.45]} />
          <meshStandardMaterial
            color="#8D5B32"
            emissive="#FFB347"
            emissiveIntensity={0.4}
            roughness={0.8}
          />
        </mesh>
        <pointLight position={[0, 0.75, 0.25]} color="#FFB347" intensity={3.2} distance={6.5} />

        {/* Radiant Star of Bethlehem above the manger */}
        <group position={[0, 3.1, 0]}>
          <mesh>
            <octahedronGeometry args={[0.38, 0]} />
            <meshBasicMaterial color="#FFE08A" />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.15, 0.08, 0.08]} />
            <meshBasicMaterial color="#FFE08A" />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[1.15, 0.08, 0.08]} />
            <meshBasicMaterial color="#FFE08A" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.09, 1.5, 0.09]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh>
            <boxGeometry args={[1.5, 0.09, 0.09]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      </group>

      {/* New Year 2027 3D Fireworks Cluster */}
      <points ref={fireworksRef} position={[0, 2.2, -40]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[fwData.positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[fwData.colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          vertexColors
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
