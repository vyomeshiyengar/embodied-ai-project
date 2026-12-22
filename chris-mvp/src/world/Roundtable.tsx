/**
 * Stakeholders scene: a civic roundtable. Each stakeholder category is a cluster of low-poly figures seated
 * around a round table, styled by role (helmets, hard hats, a child, a wheelchair user, an operator with a
 * robot). Hover a cluster for who it includes; select it to open the detail panel beside the scene.
 * Figures follow the style of Humanoid in models.tsx. Illustrative only: who is listed comes from the data.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls, RoundedBox } from '@react-three/drei';
import { Vector3, type Group } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Model } from './models';
import { useMounted } from './useMounted';

export interface StakeGroup { key: string; short: string; label: string; count: number; preview: string[] }

const SKIN = ['#f1d5b8', '#d9a77f', '#a8714a', '#6e4a32'];
const DARK = '#2b3245';
const ACCENT: Record<string, string> = { city: '#002d72', responders: '#b3261e', workers: '#c99a00', residents: '#0077d8', industry: '#4f6d8f' };

function M({ color, rough = 0.6 }: { color: string; rough?: number }) {
  return <meshStandardMaterial color={color} roughness={rough} metalness={0.05} />;
}

type Role = 'city' | 'responder' | 'worker' | 'resident' | 'child' | 'elder' | 'wheelchair' | 'operator';

/** One low-poly person. `role` adds a prop: lanyard and clipboard, helmet, hard hat, cane, wheelchair. */
function Person({ role, shirt, skin, position, rotation = 0 }: { role: Role; shirt: string; skin: string; position: [number, number, number]; rotation?: number }) {
  const scale = role === 'child' ? 0.68 : 1;
  const seated = role === 'wheelchair';
  const legY = seated ? 0.3 : 0.25;
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {!seated && (
        <>
          <mesh position={[-0.09, legY, 0]} castShadow><capsuleGeometry args={[0.065, 0.36, 4, 8]} /><M color={DARK} /></mesh>
          <mesh position={[0.09, legY, 0]} castShadow><capsuleGeometry args={[0.065, 0.36, 4, 8]} /><M color={DARK} /></mesh>
        </>
      )}
      {seated && (
        <group>
          {/* wheelchair: seat, back and two big wheels */}
          <mesh position={[0, 0.38, 0]} castShadow><boxGeometry args={[0.46, 0.06, 0.42]} /><M color="#3d4660" /></mesh>
          <mesh position={[0, 0.62, -0.2]} castShadow><boxGeometry args={[0.46, 0.46, 0.05]} /><M color="#3d4660" /></mesh>
          {[-0.26, 0.26].map((x) => (
            <mesh key={x} position={[x, 0.3, -0.02]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.28, 0.035, 8, 24]} /><M color="#1f2433" /></mesh>
          ))}
          <mesh position={[-0.09, 0.42, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.065, 0.3, 4, 8]} /><M color={DARK} /></mesh>
          <mesh position={[0.09, 0.42, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.065, 0.3, 4, 8]} /><M color={DARK} /></mesh>
        </group>
      )}
      <group position={[0, seated ? -0.08 : 0, 0]}>
        {/* torso and arms */}
        <RoundedBox args={[0.42, 0.46, 0.24]} radius={0.07} position={[0, 0.7, 0]} castShadow><M color={shirt} /></RoundedBox>
        <mesh position={[-0.27, 0.66, 0]} rotation={[0, 0, 0.12]} castShadow><capsuleGeometry args={[0.05, 0.34, 4, 8]} /><M color={shirt} /></mesh>
        <mesh position={[0.27, 0.66, 0]} rotation={[0, 0, -0.12]} castShadow><capsuleGeometry args={[0.05, 0.34, 4, 8]} /><M color={shirt} /></mesh>
        {/* head */}
        <RoundedBox args={[0.25, 0.26, 0.24]} radius={0.09} position={[0, 1.08, 0]} castShadow><M color={skin} /></RoundedBox>
        {role === 'city' && (
          <>
            <mesh position={[0, 0.78, 0.125]}><boxGeometry args={[0.04, 0.3, 0.01]} /><M color="#f1c400" /></mesh>
            <mesh position={[0.3, 0.55, 0.12]} rotation={[0.3, 0, 0]} castShadow><boxGeometry args={[0.18, 0.24, 0.02]} /><M color="#f7f8fb" /></mesh>
          </>
        )}
        {role === 'responder' && (
          <>
            <mesh position={[0, 0.62, 0.125]}><boxGeometry args={[0.42, 0.05, 0.01]} /><M color="#e8f04a" /></mesh>
            <mesh position={[0, 1.2, 0]} castShadow><sphereGeometry args={[0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><M color="#b3261e" rough={0.35} /></mesh>
          </>
        )}
        {role === 'worker' && (
          <>
            <mesh position={[0, 1.2, 0]} castShadow><sphereGeometry args={[0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><M color="#f1c400" rough={0.35} /></mesh>
            <mesh position={[0, 1.2, 0.02]}><cylinderGeometry args={[0.21, 0.21, 0.02, 20]} /><M color="#f1c400" rough={0.35} /></mesh>
            <mesh position={[0, 0.62, 0.125]}><boxGeometry args={[0.42, 0.05, 0.01]} /><M color="#ff8a00" /></mesh>
          </>
        )}
        {role === 'elder' && (
          <>
            <RoundedBox args={[0.26, 0.08, 0.25]} radius={0.04} position={[0, 1.22, 0]}><M color="#d8dbe2" /></RoundedBox>
            <mesh position={[0.34, 0.38, 0.1]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.78, 6]} /><M color="#5b4636" /></mesh>
          </>
        )}
        {role === 'operator' && (
          <mesh position={[0.22, 0.6, 0.18]} rotation={[-0.6, 0, 0]} castShadow><boxGeometry args={[0.26, 0.02, 0.18]} /><M color="#1f2433" /></mesh>
        )}
      </group>
    </group>
  );
}

/** The figures that make up each category's cluster, side by side, facing the table. */
const CLUSTER: Record<string, { role: Role; shirt: string }[]> = {
  city: [{ role: 'city', shirt: '#002d72' }, { role: 'city', shirt: '#3a5a8c' }, { role: 'city', shirt: '#5d6b82' }],
  responders: [{ role: 'responder', shirt: '#22324f' }, { role: 'responder', shirt: '#b3261e' }, { role: 'responder', shirt: '#22324f' }],
  workers: [{ role: 'worker', shirt: '#3f5a7a' }, { role: 'worker', shirt: '#6b7b8f' }, { role: 'worker', shirt: '#3f5a7a' }],
  residents: [{ role: 'elder', shirt: '#8a6f9e' }, { role: 'child', shirt: '#2f9e8f' }, { role: 'resident', shirt: '#0077d8' }, { role: 'wheelchair', shirt: '#d07a3a' }],
  industry: [{ role: 'operator', shirt: '#4f6d8f' }, { role: 'operator', shirt: '#2b3245' }],
};

interface Seat { group: StakeGroup; pos: [number, number, number]; facing: number }

function Cluster({ seat, index, selected, hovered, onHover, onSelect, paused }: {
  seat: Seat; index: number; selected: boolean; hovered: boolean; paused: boolean;
  onHover: (key: string | null) => void; onSelect: (key: string) => void;
}) {
  const ref = useRef<Group>(null);
  const figures = CLUSTER[seat.group.key] ?? CLUSTER.residents;
  const mounted = useMounted();
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const lift = hovered || selected ? 0.12 : 0;
    g.position.y += (lift - g.position.y) * 0.15;
    if (!paused) g.rotation.y = Math.sin(clock.elapsedTime * 0.8 + index) * 0.04;
  });
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover(seat.group.key); document.body.style.cursor = 'pointer'; };
  const out = () => { onHover(null); document.body.style.cursor = ''; };
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(seat.group.key); };
  const accent = ACCENT[seat.group.key] ?? '#0077d8';
  const more = seat.group.count - seat.group.preview.length;
  return (
    <group position={seat.pos} rotation={[0, seat.facing, 0]}>
      <group ref={ref} onPointerOver={over} onPointerOut={out} onClick={click}>
        {/* invisible hit area so the whole cluster is easy to hover */}
        <mesh position={[0, 0.7, 0]} visible={false}><boxGeometry args={[2.4, 1.6, 1.2]} /><meshBasicMaterial /></mesh>
        {figures.map((f, i) => (
          <Person key={i} role={f.role} shirt={f.shirt} skin={SKIN[(i + index) % SKIN.length]}
            position={[(i - (figures.length - 1) / 2) * 0.62, 0, 0]} />
        ))}
        {seat.group.key === 'industry' && (
          <group position={[0.95, 0, 0.2]} scale={0.9}><Model kind="sidewalk-robot" color={accent} highlight={selected} /></group>
        )}
      </group>
      {/* floor disc in the category color */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.25, 40]} />
        <meshStandardMaterial color={accent} transparent opacity={selected ? 0.32 : hovered ? 0.22 : 0.12} />
      </mesh>
      {selected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.25, 1.36, 48]} /><meshBasicMaterial color={accent} /></mesh>
      )}
      {mounted && (
        <Html position={[0, 1.75, 0]} center zIndexRange={[20, 0]}>
          <div className="stake-label">
          <button type="button" className={`stake-tag${selected ? ' active' : ''}`} data-stake-tag={seat.group.key}
            onClick={() => onSelect(seat.group.key)} onMouseEnter={() => onHover(seat.group.key)} onMouseLeave={() => onHover(null)}>
            <span className="long">{seat.group.label}</span><span className="short">{seat.group.short}</span>
          </button>
          {hovered && !selected && (
            <div className="stake-tip" role="tooltip">
              <strong>{seat.group.label}</strong>
              <span>{seat.group.preview.join(', ')}{more > 0 ? `, and ${more} more` : ''}</span>
            </div>
          )}
          </div>
        </Html>
      )}
    </group>
  );
}

function Table() {
  return (
    <group>
      {/* plaza */}
      <mesh position={[0, -0.1, 0]} receiveShadow><cylinderGeometry args={[7.2, 7.4, 0.2, 64]} /><M color="#e3e8f0" rough={0.9} /></mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[6.6, 6.8, 64]} /><M color="#cfd7e4" /></mesh>
      {/* round table */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow><cylinderGeometry args={[1.35, 1.35, 0.1, 48]} /><M color="#f7f8fb" rough={0.4} /></mesh>
      <mesh position={[0, 0.775, 0]}><torusGeometry args={[1.35, 0.025, 8, 64]} /><M color="#68ace5" /></mesh>
      <mesh position={[0, 0.36, 0]} castShadow><cylinderGeometry args={[0.22, 0.4, 0.72, 16]} /><M color="#c9d1de" /></mesh>
      {/* papers on the table */}
      {[0, 1.3, 2.6, 3.9, 5.2].map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.85, 0.78, Math.sin(a) * 0.85]} rotation={[-Math.PI / 2, 0, a]}><planeGeometry args={[0.3, 0.22]} /><M color="#ffffff" /></mesh>
      ))}
    </group>
  );
}

function CameraRig({ focus, home }: { focus: [number, number, number] | null; home: { pos: Vector3; target: Vector3 } }) {
  const controls = useThree((s) => s.controls) as unknown as OrbitControlsImpl | null;
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const goal = useRef<{ pos: Vector3; target: Vector3 } | null>(null);
  // Narrow screens see less of the table side to side, so pull the camera back.
  const k = aspect < 1.4 ? Math.min(2.4, 1.4 / aspect) : 1;
  useEffect(() => {
    // Frame a selected cluster from across the table, so the figures face the camera.
    const r = focus ? Math.hypot(focus[0], focus[2]) || 1 : 1;
    const away = (from: Vector3, to: Vector3) => to.clone().add(from.clone().sub(to).multiplyScalar(k));
    if (focus) {
      const target = new Vector3(focus[0], 0.8, focus[2]);
      goal.current = { target, pos: away(new Vector3(focus[0] - (focus[0] / r) * 6, 4, focus[2] - (focus[2] / r) * 6), target) };
    } else {
      goal.current = { pos: away(home.pos, home.target), target: home.target.clone() };
    }
    invalidate();
  }, [focus?.[0], focus?.[2], home, k, invalidate]);
  useFrame(() => {
    if (!goal.current || !controls) return;
    camera.position.lerp(goal.current.pos, 0.08);
    controls.target.lerp(goal.current.target, 0.08);
    controls.update();
    // Keep drawing until the camera arrives, even when animation is paused.
    if (camera.position.distanceTo(goal.current.pos) < 0.05) goal.current = null; else invalidate();
  });
  return null;
}

export default function Roundtable({ groups, selected, onSelect, resetKey, paused }: {
  groups: StakeGroup[]; selected?: string; onSelect: (key: string | undefined) => void; resetKey: number; paused: boolean;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const seats: Seat[] = useMemo(() => groups.map((g, i) => {
    // Seat the clusters in an arc on the far side of the table, so every face looks toward the table and the viewer.
    const span = Math.min(Math.PI * 0.86, (groups.length - 1) * Math.PI * 0.3);
    const a = Math.PI * 1.5 + (groups.length === 1 ? 0 : (i / (groups.length - 1) - 0.5) * span);
    const r = 3.9;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    return { group: g, pos: [x, 0, z] as [number, number, number], facing: Math.atan2(-x, -z) };
  }), [groups]);
  const home = useMemo(() => ({ pos: new Vector3(0, 7, 7.6), target: new Vector3(0, 0.5, -1.7) }), [resetKey]);
  const focus = seats.find((s) => s.group.key === selected)?.pos ?? null;
  return (
    <Canvas frameloop={paused ? 'demand' : 'always'} shadows dpr={[1, 2]}
      camera={{ position: home.pos.toArray() as [number, number, number], fov: 40, near: 0.1, far: 200 }}
      onPointerMissed={() => onSelect(undefined)}>
      <color attach="background" args={['#eef2f8']} />
      <fog attach="fog" args={['#eef2f8', 22, 40]} />
      <hemisphereLight args={['#ffffff', '#c9d2e3', 0.9]} />
      <directionalLight position={[6, 12, 5]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
      <Table />
      {seats.map((s, i) => (
        <Cluster key={s.group.key} seat={s} index={i} paused={paused} selected={s.group.key === selected} hovered={s.group.key === hovered}
          onHover={setHovered} onSelect={(k) => onSelect(k === selected ? undefined : k)} />
      ))}
      <ContactShadows position={[0, -0.01, 0]} scale={18} opacity={0.25} blur={2.5} far={4} />
      <OrbitControls makeDefault enablePan={false} minDistance={5} maxDistance={22} maxPolarAngle={Math.PI / 2.3} target={home.target.toArray() as [number, number, number]} />
      <CameraRig focus={focus} home={home} />
    </Canvas>
  );
}
