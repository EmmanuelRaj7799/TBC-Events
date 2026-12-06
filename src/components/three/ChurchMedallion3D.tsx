import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ChurchMedallion3DProps {
  dragRotationRef: React.MutableRefObject<{ x: number; y: number; vx: number; vy: number; isDragging: boolean }>;
  scrollProgressRef: React.MutableRefObject<number>;
  isSoftwareGl: boolean;
  isLightTheme: boolean;
}

function createMedallionDialTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Soft sky-blue disc background matching logo
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 470);
  grad.addColorStop(0, '#E3F2FD');
  grad.addColorStop(0.65, '#CFE6F7');
  grad.addColorStop(1, '#B4D6F0');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 480, 0, Math.PI * 2);
  ctx.fill();

  // Outer royal-navy band inside outer gold rim
  ctx.strokeStyle = '#0B2E7A';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(cx, cy, 456, 0, Math.PI * 2);
  ctx.stroke();

  // Thin inner gold ring
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 255, 0, Math.PI * 2);
  ctx.stroke();

  // Arched text helper
  const drawArchedText = (
    text: string,
    radius: number,
    startAngle: number,
    endAngle: number,
    top: boolean,
  ) => {
    ctx.save();
    ctx.font = 'bold 84px "Cinzel", Georgia, serif';
    ctx.fillStyle = '#061433';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    ctx.shadowBlur = 4;

    const chars = text.split('');
    const totalSpan = endAngle - startAngle;
    const step = chars.length > 1 ? totalSpan / (chars.length - 1) : 0;

    chars.forEach((char, i) => {
      const angle = startAngle + i * step;
      ctx.save();
      ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.rotate(top ? angle + Math.PI / 2 : angle - Math.PI / 2);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    });
    ctx.restore();
  };

  // "Transfiguration" arched along top
  drawArchedText('Transfiguration', 352, -Math.PI * 0.87, -Math.PI * 0.13, true);
  // "Baptist Church" arched along bottom
  drawArchedText('Baptist Church', 362, Math.PI * 0.84, Math.PI * 0.16, false);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;

  // Bump map for embossed lettering
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  bctx.strokeStyle = '#ffffff';
  bctx.lineWidth = 10;
  bctx.beginPath();
  bctx.arc(cx, cy, 255, 0, Math.PI * 2);
  bctx.stroke();

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createRayTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const vGrad = ctx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0, 'rgba(255, 224, 138, 0)');
  vGrad.addColorStop(0.35, 'rgba(255, 224, 138, 0.55)');
  vGrad.addColorStop(0.5, 'rgba(255, 240, 190, 0.85)');
  vGrad.addColorStop(0.65, 'rgba(255, 224, 138, 0.55)');
  vGrad.addColorStop(1, 'rgba(255, 224, 138, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 64, 256);

  // Soft horizontal feathering
  ctx.globalCompositeOperation = 'destination-in';
  const hGrad = ctx.createLinearGradient(0, 0, 64, 0);
  hGrad.addColorStop(0, 'rgba(255,255,255,0)');
  hGrad.addColorStop(0.5, 'rgba(255,255,255,1)');
  hGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, 64, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrossGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const armW = 0.14;
  const topH = 0.42;
  const botH = 0.68;
  const sideW = 0.36;

  shape.moveTo(-armW, topH);
  shape.lineTo(armW, topH);
  shape.lineTo(armW, armW);
  shape.lineTo(sideW, armW);
  shape.lineTo(sideW, -armW);
  shape.lineTo(armW, -armW);
  shape.lineTo(armW, -botH);
  shape.lineTo(-armW, -botH);
  shape.lineTo(-armW, -armW);
  shape.lineTo(-sideW, -armW);
  shape.lineTo(-sideW, armW);
  shape.lineTo(-armW, armW);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

export function ChurchMedallion3D({
  dragRotationRef,
  scrollProgressRef,
  isSoftwareGl,
  isLightTheme,
}: ChurchMedallion3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const shimmerLightRef = useRef<THREE.PointLight>(null);
  const raysRef = useRef<THREE.Group>(null);

  const { map, bumpMap } = useMemo(() => createMedallionDialTexture(), []);
  const rayTex = useMemo(() => createRayTexture(), []);
  const crossGeo = useMemo(() => createCrossGeometry(), []);

  useEffect(() => {
    return () => {
      map.dispose();
      bumpMap.dispose();
      rayTex.dispose();
      crossGeo.dispose();
    };
  }, [map, bumpMap, rayTex, crossGeo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = scrollProgressRef.current;

    if (!groupRef.current) return;

    // Medallion appears prominently in Hero (progress < 0.16) and returns at Closing (progress > 0.83)
    const heroWeight = Math.max(0, 1 - progress / 0.16);
    const closingWeight = Math.max(0, (progress - 0.83) / 0.15);
    const presence = Math.max(heroWeight, closingWeight);

    // Responsive scale so the full circular medallion fits cleanly below the navbar on all viewports
    const aspect = state.size.width / Math.max(1, state.size.height);
    const baseFitScale = aspect < 0.75 ? 0.52 : aspect < 1.1 ? 0.58 : 0.62;

    const targetScale = 0.01 + presence * baseFitScale;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5.5, dt),
    );
    groupRef.current.visible = groupRef.current.scale.x > 0.03;

    // Position medallion cleanly in the upper-center Hero stage with generous clearance under navbar
    const targetY = closingWeight > heroWeight ? 0.6 : 0.84 + Math.sin(t * 1.1) * 0.035;
    const targetZ = closingWeight > heroWeight ? -38 : 0.0;
    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 5, dt);
    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ, 5, dt);

    // Interactive drag + idle rotation
    if (!dragRotationRef.current.isDragging) {
      dragRotationRef.current.vx = THREE.MathUtils.damp(dragRotationRef.current.vx, 0, 4, dt);
      dragRotationRef.current.vy = THREE.MathUtils.damp(dragRotationRef.current.vy, 0, 4, dt);
      dragRotationRef.current.y += dragRotationRef.current.vy * dt;
      dragRotationRef.current.x += dragRotationRef.current.vx * dt;
      dragRotationRef.current.x = THREE.MathUtils.damp(dragRotationRef.current.x, 0, 2.5, dt);
      dragRotationRef.current.y += dt * 0.32;
    }

    groupRef.current.rotation.y = THREE.MathUtils.damp(
      groupRef.current.rotation.y,
      dragRotationRef.current.y,
      10,
      dt,
    );
    groupRef.current.rotation.x = THREE.MathUtils.damp(
      groupRef.current.rotation.x,
      dragRotationRef.current.x,
      10,
      dt,
    );

    // Periodic shimmering light sweep across the gold cross & rim every ~4.5s
    if (shimmerLightRef.current) {
      const cycle = (t % 4.5) / 4.5;
      const sweepX = Math.sin(cycle * Math.PI * 2) * 2.4;
      shimmerLightRef.current.position.set(sweepX, Math.cos(cycle * Math.PI) * 1.4, 2.2);
      shimmerLightRef.current.intensity = isLightTheme ? 1.4 : 2.1;
    }

    if (raysRef.current) {
      raysRef.current.rotation.z = t * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.96, 0]}>
      {/* Sweeping specular shimmer light */}
      <pointLight ref={shimmerLightRef} color="#FFE08A" intensity={2.0} distance={7} />

      {/* Outer beveled gold rim */}
      <mesh>
        <torusGeometry args={[1.36, 0.065, 24, 96]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.94}
          roughness={0.16}
          emissive="#8a6508"
          emissiveIntensity={0.16}
        />
      </mesh>

      {/* Navy outer accent ring */}
      <mesh position={[0, 0, 0.015]}>
        <torusGeometry args={[1.29, 0.032, 16, 96]} />
        <meshStandardMaterial color="#0B2E7A" metalness={0.45} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0, -0.015]}>
        <torusGeometry args={[1.29, 0.032, 16, 96]} />
        <meshStandardMaterial color="#0B2E7A" metalness={0.45} roughness={0.38} />
      </mesh>

      {/* Frosted sky-blue glass backing disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.31, 1.31, 0.075, 64]} />
        <meshPhysicalMaterial
          color="#CFE6F7"
          roughness={0.28}
          metalness={0.05}
          clearcoat={0.85}
          clearcoatRoughness={0.2}
          transmission={isSoftwareGl ? 0 : 0.22}
          transparent
          opacity={0.95}
          ior={1.5}
        />
      </mesh>

      {/* Front & Back embossed dial faces */}
      <mesh position={[0, 0, 0.042]}>
        <circleGeometry args={[1.26, 64]} />
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.018}
          roughness={0.55}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, 0, -0.042]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[1.26, 64]} />
        <meshStandardMaterial
          map={map}
          bumpMap={bumpMap}
          bumpScale={0.018}
          roughness={0.55}
          metalness={0.08}
        />
      </mesh>

      {/* Inner thin gold ring (front & back) */}
      <mesh position={[0, 0, 0.05]}>
        <torusGeometry args={[0.72, 0.018, 12, 72]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.16} />
      </mesh>
      <mesh position={[0, 0, -0.05]}>
        <torusGeometry args={[0.72, 0.018, 12, 72]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.16} />
      </mesh>

      {/* Two small gold dots left and right */}
      {[-0.99, 0.99].map((xPos, idx) => (
        <mesh key={idx} position={[xPos, -0.04, 0]}>
          <sphereGeometry args={[0.055, 20, 20]} />
          <meshStandardMaterial color="#FFE08A" metalness={0.95} roughness={0.16} />
        </mesh>
      ))}

      {/* Center Beveled Gold Cross protruding on both sides */}
      <mesh geometry={crossGeo} position={[0, 0.04, 0]} scale={[0.92, 0.92, 1.28]}>
        <meshStandardMaterial
          color="#F5CA5C"
          metalness={0.94}
          roughness={0.14}
          emissive="#9C7510"
          emissiveIntensity={0.22}
        />
      </mesh>

      {/* Soft feathered golden light rays behind the cross */}
      <group ref={raysRef} position={[0, 0, -0.22]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
            <planeGeometry args={[0.28, 3.3]} />
            <meshBasicMaterial
              map={rayTex}
              color="#FFE08A"
              transparent
              opacity={isLightTheme ? 0.14 : 0.22}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
