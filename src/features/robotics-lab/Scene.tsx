import { OrbitControls } from '@react-three/drei/core/OrbitControls';
import { RoundedBox } from '@react-three/drei/core/RoundedBox';
import { TransformControls } from '@react-three/drei/core/TransformControls';
import { Canvas } from '@react-three/fiber';
import { useCallback, useState, type ReactNode } from 'react';
import type { Group } from 'three';
import type { CatalogComponent, RobotAssemblyPart, Vec3 } from './model';
import { CATALOG } from './model';

type TransformMode = 'translate' | 'rotate';
interface PartMeshProps {
  part: RobotAssemblyPart;
  selected: boolean;
  mode: TransformMode;
  snap: boolean;
  onSelect: (id: string) => void;
  onTransform: (id: string, position: Vec3, rotation: Vec3) => void;
  children: ReactNode;
}

function BoardDetails({ size, boardId }: { size: Vec3; boardId: string }) {
  const isNano = boardId === 'nano';
  const isEsp = boardId === 'esp32';
  const pinCount = isNano ? 8 : isEsp ? 7 : 10;
  return <>
    <mesh position={[0, size[1] / 2 + 0.001, 0]}><boxGeometry args={[size[0] * 0.9, 0.002, size[2] * 0.84]} /><meshStandardMaterial color={isEsp ? '#263d48' : '#278f79'} roughness={0.76} /></mesh>
    <mesh position={[0, size[1] / 2 + 0.003, isNano ? 0 : -size[2] * 0.06]}><boxGeometry args={[size[0] * (isNano ? 0.28 : 0.35), 0.005, size[2] * 0.36]} /><meshStandardMaterial color="#111b24" roughness={0.46} /></mesh>
    <mesh position={[size[0] * 0.31, size[1] / 2 + 0.004, size[2] * 0.27]}><boxGeometry args={[size[0] * 0.18, 0.005, size[2] * 0.14]} /><meshStandardMaterial color="#d4dce0" metalness={0.48} roughness={0.35} /></mesh>
    <mesh position={[-size[0] * 0.32, size[1] / 2 + 0.004, -size[2] * 0.27]}><boxGeometry args={[size[0] * 0.13, 0.004, size[2] * 0.12]} /><meshStandardMaterial color="#19252d" metalness={0.35} roughness={0.4} /></mesh>
    {!isNano && <mesh position={[0, size[1] / 2 + 0.005, size[2] * 0.43]}><boxGeometry args={[size[0] * 0.2, 0.01, size[2] * 0.12]} /><meshStandardMaterial color="#a6b1b8" metalness={0.66} roughness={0.32} /></mesh>}
    {[-1, 1].flatMap((side) => Array.from({ length: pinCount }, (_, index) => <group key={`${side}-${index}`} position={[(index - (pinCount - 1) / 2) * size[0] * 0.082, size[1] / 2 + 0.004, side * size[2] * 0.38]}>
      <mesh><boxGeometry args={[size[0] * 0.038, 0.004, size[2] * 0.13]} /><meshStandardMaterial color="#151e25" roughness={0.5} /></mesh>
      <mesh position={[0, 0.004, 0]}><boxGeometry args={[size[0] * 0.016, 0.006, size[2] * 0.1]} /><meshStandardMaterial color="#d4b45c" metalness={0.62} roughness={0.34} /></mesh>
    </group>))}
    {[[-0.25, '#38d78c'], [0.25, '#e4b956']].map(([x, color]) => <mesh key={String(x)} position={[Number(x) * size[0], size[1] / 2 + 0.005, -size[2] * 0.38]}><sphereGeometry args={[size[1] * 0.18, 10, 8]} /><meshStandardMaterial color={String(color)} emissive={String(color)} emissiveIntensity={0.24} /></mesh>)}
  </>;
}

function Wheel({ size }: { size: Vec3 }) {
  const radius = size[1] / 2;
  return <group rotation={[0, 0, Math.PI / 2]}>
    <mesh><cylinderGeometry args={[radius, radius, size[0], 24]} /><meshStandardMaterial color="#1d2a34" roughness={0.88} /></mesh>
    {Array.from({ length: 16 }, (_, index) => {
      const angle = index * Math.PI / 8;
      return <mesh key={index} position={[Math.cos(angle) * radius * 0.96, 0, Math.sin(angle) * radius * 0.96]} rotation={[0, -angle, 0]}><boxGeometry args={[radius * 0.17, size[0] * 0.82, radius * 0.12]} /><meshStandardMaterial color="#27343c" roughness={0.92} /></mesh>;
    })}
    <mesh><torusGeometry args={[radius * 0.73, radius * 0.2, 10, 24]} /><meshStandardMaterial color="#344b5a" metalness={0.38} roughness={0.45} /></mesh>
    <mesh><cylinderGeometry args={[radius * 0.37, radius * 0.37, size[0] * 1.08, 20]} /><meshStandardMaterial color="#a7b6c1" metalness={0.74} roughness={0.3} /></mesh>
    <mesh position={[0, size[0] * 0.56, 0]}><cylinderGeometry args={[radius * 0.11, radius * 0.11, size[0] * 0.24, 12]} /><meshStandardMaterial color="#e2b966" metalness={0.5} /></mesh>
  </group>;
}

function Motor({ size }: { size: Vec3 }) {
  return <>
    <group position={[0, 0, size[2] * 0.12]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[size[1] * 0.4, size[1] * 0.4, size[2] * 0.58, 24]} /><meshStandardMaterial color="#b8792f" metalness={0.42} roughness={0.48} /></mesh>
      <mesh position={[0, size[2] * 0.24, 0]}><torusGeometry args={[size[1] * 0.4, size[1] * 0.045, 8, 24]} /><meshStandardMaterial color="#e2b768" metalness={0.55} /></mesh>
    </group>
    <group position={[0, 0, -size[2] * 0.29]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[size[1] * 0.39, size[1] * 0.39, size[2] * 0.38, 20]} /><meshStandardMaterial color="#b8c2c8" metalness={0.72} roughness={0.34} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * size[1] * 0.29, 0, 0]}><boxGeometry args={[size[1] * 0.16, size[2] * 0.31, size[1] * 0.2]} /><meshStandardMaterial color="#27343c" metalness={0.48} /></mesh>)}
    </group>
    <mesh position={[0, 0, -size[2] * 0.53]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[size[1] * 0.11, size[1] * 0.11, size[2] * 0.22, 12]} /><meshStandardMaterial color="#e6c36d" metalness={0.58} /></mesh>
    <mesh position={[0, size[1] * 0.39, size[2] * 0.1]}><boxGeometry args={[size[0] * 0.34, size[1] * 0.14, size[2] * 0.28]} /><meshStandardMaterial color="#293b46" metalness={0.5} /></mesh>
    <mesh position={[0, size[1] * 0.48, size[2] * 0.16]}><boxGeometry args={[size[0] * 0.13, size[1] * 0.025, size[2] * 0.12]} /><meshStandardMaterial color="#d9e1e5" metalness={0.35} /></mesh>
  </>;
}

function DistanceSensor({ size }: { size: Vec3 }) {
  return <>
    <mesh><boxGeometry args={size} /><meshStandardMaterial color="#306fa1" roughness={0.6} /></mesh>
    {[-1, 1].map((side) => <group key={side} position={[side * size[0] * 0.25, 0, -size[2] * 0.42]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[size[1] * 0.38, size[1] * 0.38, size[2] * 1.05, 20]} /><meshStandardMaterial color="#98a9b4" metalness={0.7} roughness={0.28} /></mesh>
      <mesh position={[0, -size[2] * 0.54, 0]}><cylinderGeometry args={[size[1] * 0.28, size[1] * 0.28, size[2] * 0.12, 20]} /><meshStandardMaterial color="#293b47" metalness={0.35} /></mesh>
    </group>)}
    <mesh position={[0, size[1] * 0.55, 0]}><boxGeometry args={[size[0] * 0.74, size[1] * 0.12, size[2] * 0.08]} /><meshStandardMaterial color="#d1b461" metalness={0.55} /></mesh>
  </>;
}

function LineSensor({ size }: { size: Vec3 }) {
  return <>
    <mesh><boxGeometry args={size} /><meshStandardMaterial color="#242e39" roughness={0.5} /></mesh>
    <mesh position={[0, size[1] * 0.52, 0]}><boxGeometry args={[size[0] * 0.86, size[1] * 0.15, size[2] * 0.78]} /><meshStandardMaterial color="#bd3e55" roughness={0.5} /></mesh>
    {[-0.38, -0.19, 0, 0.19, 0.38].map((fraction) => <group key={fraction} position={[fraction * size[0], -size[1] * 0.54, -size[2] * 0.3]}>
      <mesh><cylinderGeometry args={[size[1] * 0.24, size[1] * 0.24, size[1] * 0.42, 12]} /><meshStandardMaterial color="#111820" metalness={0.3} roughness={0.42} /></mesh>
      <mesh position={[0, -size[1] * 0.18, 0]}><sphereGeometry args={[size[1] * 0.13, 12, 10]} /><meshStandardMaterial color="#d9e4e9" metalness={0.5} roughness={0.28} /></mesh>
    </group>)}
    {Array.from({ length: 5 }, (_, index) => <mesh key={index} position={[(index - 2) * size[0] * 0.15, size[1] * 0.62, size[2] * 0.25]}><boxGeometry args={[size[0] * 0.075, size[1] * 0.06, size[2] * 0.12]} /><meshStandardMaterial color="#d4b45c" metalness={0.65} /></mesh>)}
  </>;
}

function Servo({ size }: { size: Vec3 }) {
  return <>
    <mesh><boxGeometry args={size} /><meshStandardMaterial color="#b74458" roughness={0.58} /></mesh>
    {[-1, 1].map((side) => <mesh key={side} position={[side * size[0] * 0.38, -size[1] * 0.18, 0]}><boxGeometry args={[size[0] * 0.24, size[1] * 0.38, size[2] * 0.72]} /><meshStandardMaterial color="#a83c50" roughness={0.62} /></mesh>)}
    <mesh position={[0, size[1] * 0.55, 0]}><cylinderGeometry args={[size[0] * 0.2, size[0] * 0.2, size[1] * 0.18, 20]} /><meshStandardMaterial color="#d4dce1" metalness={0.68} /></mesh>
    <mesh position={[0, size[1] * 0.69, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[size[0] * 0.1, size[1] * 0.1, size[2] * 1.48]} /><meshStandardMaterial color="#edf0f2" roughness={0.5} /></mesh>
    <mesh position={[0, size[1] * 0.76, 0]}><cylinderGeometry args={[size[0] * 0.075, size[0] * 0.075, size[1] * 0.12, 12]} /><meshStandardMaterial color="#71838e" metalness={0.45} /></mesh>
    <mesh position={[0, -size[1] * 0.38, size[2] * 0.3]}><boxGeometry args={[size[0] * 0.22, size[1] * 0.2, size[2] * 0.16]} /><meshStandardMaterial color="#252f35" roughness={0.7} /></mesh>
  </>;
}

function WorkbenchPartGeometry({ item, size }: { item: CatalogComponent; size: Vec3 }) {
  const walnut = '#795238';
  const black = '#20262b';
  const box = (color = item.color, metalness = 0.12, roughness = 0.62) => <mesh castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} metalness={metalness} roughness={roughness} /></mesh>;
  switch (item.id) {
    case 'desk-top': return <RoundedBox args={size} radius={0.008} smoothness={4} castShadow receiveShadow><meshStandardMaterial color={walnut} roughness={0.48} /></RoundedBox>;
    case 'desk-leg': return box(black, 0.72, 0.34);
    case 'desk-foot': return <mesh castShadow receiveShadow><cylinderGeometry args={[size[0] / 2, size[0] / 2, size[1], 32]} /><meshStandardMaterial color="#101417" roughness={0.88} /></mesh>;
    case 'desk-rail-long': case 'desk-rail-side': return <>{box('#252b30', 0.62, 0.38)}<mesh position={[0, size[1] * 0.28, 0]}><boxGeometry args={[size[0] * 0.88, size[1] * 0.12, size[2] * 0.88]} /><meshStandardMaterial color="#3b444a" metalness={0.54} roughness={0.42} /></mesh></>;
    case 'desk-drawer': return <>{box('#343a3f', 0.38, 0.48)}<mesh position={[0, size[1] * 0.34, size[2] * 0.48]}><boxGeometry args={[size[0] * 0.92, size[1] * 0.12, size[2] * 0.025]} /><meshStandardMaterial color="#4a5258" metalness={0.22} roughness={0.48} /></mesh></>;
    case 'drawer-handle': return <><mesh><boxGeometry args={size} /><meshStandardMaterial color="#111518" metalness={0.72} roughness={0.28} /></mesh><mesh position={[0, -size[1] * 1.3, 0]}><boxGeometry args={[size[0] * 0.72, size[1] * 0.7, size[2] * 0.7]} /><meshStandardMaterial color="#111518" metalness={0.72} roughness={0.28} /></mesh></>;
    case 'cable-tray': return <><mesh position={[0, size[1] * 0.3, 0]}><boxGeometry args={[size[0], size[1] * 0.25, size[2]]} /><meshStandardMaterial color="#171c20" metalness={0.38} roughness={0.62} /></mesh><mesh position={[0, -size[1] * 0.38, 0]}><boxGeometry args={[size[0] * 0.94, size[1] * 0.18, size[2] * 0.88]} /><meshStandardMaterial color="#0f1418" metalness={0.3} roughness={0.72} /></mesh>{[-1, 1].map((x) => <mesh key={x} position={[x * size[0] * 0.43, 0, 0]}><boxGeometry args={[size[0] * 0.035, size[1] * 0.72, size[2] * 1.15]} /><meshStandardMaterial color="#30383e" metalness={0.6} /></mesh>)}</>;
    case 'cable-grommet': return <><mesh position={[0, -size[1] * 0.42, 0]}><cylinderGeometry args={[size[0] * 0.39, size[0] * 0.39, size[1] * 0.12, 32]} /><meshStandardMaterial color="#0b1115" roughness={0.85} /></mesh><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[size[0] * 0.42, size[1] * 0.28, 10, 32]} /><meshStandardMaterial color="#252b30" metalness={0.65} roughness={0.34} /></mesh></>;
    case 'monitor-riser': return <RoundedBox args={size} radius={0.004} smoothness={3} castShadow receiveShadow><meshStandardMaterial color={walnut} roughness={0.48} /></RoundedBox>;
    case 'riser-support': return <>{box('#252b30', 0.65, 0.38)}<mesh position={[0, -size[1] * 0.28, size[2] * 0.45]}><boxGeometry args={[size[0] * 0.58, size[1] * 0.3, 0.003]} /><meshStandardMaterial color="#3e484e" metalness={0.55} /></mesh></>;
    case 'monitor-bezel': return <><mesh castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color="#12191f" metalness={0.24} roughness={0.35} /></mesh><mesh position={[0, 0, size[2] * 0.53]}><boxGeometry args={[size[0] * 0.965, size[1] * 0.91, size[2] * 0.08]} /><meshStandardMaterial color="#102b3a" metalness={0.18} roughness={0.28} emissive="#07202b" emissiveIntensity={0.32} /></mesh><mesh position={[0, -size[1] * 0.47, size[2] * 0.56]}><boxGeometry args={[size[0] * 0.12, size[1] * 0.018, size[2] * 0.08]} /><meshStandardMaterial color="#20bac0" emissive="#0a7279" emissiveIntensity={0.35} /></mesh></>;
    case 'monitor-stand-base': return <>{box('#242b31', 0.62, 0.38)}<mesh position={[0, size[1] * 0.55, 0]}><cylinderGeometry args={[0.018, 0.024, size[1] * 0.3, 24]} /><meshStandardMaterial color="#87939b" metalness={0.75} roughness={0.28} /></mesh></>;
    case 'monitor-stand-post': return box('#37434b', 0.68, 0.32);
    case 'keyboard': return <>{<RoundedBox args={size} radius={0.004} smoothness={3} castShadow receiveShadow><meshStandardMaterial color="#242a30" roughness={0.48} /></RoundedBox>}{Array.from({ length: 4 }, (_, row) => Array.from({ length: row === 3 ? 10 : 14 }, (_, column) => {
      const keyWidth = size[0] * (row === 3 && column === 5 ? 0.17 : 0.052);
      const x = -size[0] * 0.44 + column * (size[0] * 0.061) + (row === 3 && column > 5 ? size[0] * 0.07 : 0);
      return <mesh key={`${row}-${column}`} position={[x, size[1] * 0.78, -size[2] * 0.37 + row * size[2] * 0.245]}><boxGeometry args={[keyWidth, size[1] * 0.28, size[2] * 0.16]} /><meshStandardMaterial color={(row + column) % 7 === 0 ? '#3b464e' : '#56616a'} roughness={0.42} /></mesh>;
    }))}</>;
    case 'mousepad': return <RoundedBox args={size} radius={0.012} smoothness={4} castShadow receiveShadow><meshStandardMaterial color="#343a3f" roughness={0.92} /></RoundedBox>;
    case 'mouse': return <><mesh position={[0, size[1] * 0.05, 0]} scale={[size[0], size[1] * 1.8, size[2]]}><sphereGeometry args={[0.5, 24, 16]} /><meshStandardMaterial color="#151b20" metalness={0.18} roughness={0.35} /></mesh><mesh position={[0, size[1] * 0.82, size[2] * 0.08]}><boxGeometry args={[size[0] * 0.012, size[1] * 0.26, size[2] * 0.16]} /><meshStandardMaterial color="#89959d" metalness={0.55} roughness={0.3} /></mesh></>;
    case 'electronics-mat': return <RoundedBox args={size} radius={0.008} smoothness={3} receiveShadow><meshStandardMaterial color="#343a40" roughness={0.92} /></RoundedBox>;
    case 'breadboard': return <>{box('#edf0ec', 0.02, 0.65)}{Array.from({ length: 6 }, (_, row) => Array.from({ length: 17 }, (_, column) => <mesh key={`${row}-${column}`} position={[-size[0] * 0.43 + column * size[0] * 0.053, size[1] * 0.54, -size[2] * 0.34 + row * size[2] * 0.135]}><cylinderGeometry args={[0.00085, 0.00085, 0.0007, 8]} /><meshStandardMaterial color={row === 0 || row === 5 ? '#d75a57' : '#58636a'} /></mesh>))}{[-1, 1].map((side) => <mesh key={side} position={[side * size[0] * 0.47, size[1] * 0.54, 0]}><boxGeometry args={[size[0] * 0.035, 0.001, size[2] * 0.9]} /><meshStandardMaterial color={side < 0 ? '#d75a57' : '#4c88b2'} /></mesh>)}</>;
    case 'uno-board': case 'esp32-board': {
      const esp = item.id === 'esp32-board';
      return <><mesh castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={item.color} metalness={0.1} roughness={0.74} /></mesh><mesh position={[0, size[1] * 0.8, -size[2] * 0.1]}><boxGeometry args={[size[0] * (esp ? 0.53 : 0.42), size[1] * 1.4, size[2] * 0.37]} /><meshStandardMaterial color="#141d24" metalness={0.28} roughness={0.38} /></mesh>{!esp && <mesh position={[-size[0] * 0.43, size[1] * 0.7, size[2] * 0.3]}><boxGeometry args={[size[0] * 0.18, size[1] * 1.5, size[2] * 0.25]} /><meshStandardMaterial color="#a6b0b6" metalness={0.76} roughness={0.3} /></mesh>}<mesh position={[0, size[1] * 1.05, size[2] * 0.38]}><boxGeometry args={[size[0] * 0.16, size[1] * 1.5, size[2] * 0.18]} /><meshStandardMaterial color="#a9b5bc" metalness={0.72} /></mesh>{[-1, 1].flatMap((side) => Array.from({ length: esp ? 6 : 8 }, (_, i) => <mesh key={`${side}-${i}`} position={[(i - (esp ? 2.5 : 3.5)) * size[0] * 0.105, size[1] * 0.75, side * size[2] * 0.43]}><boxGeometry args={[size[0] * 0.025, size[1] * 1.3, size[2] * 0.12]} /><meshStandardMaterial color="#d6b85d" metalness={0.62} /></mesh>))}{esp && <mesh position={[0, size[1] * 1.08, -size[2] * 0.38]}><boxGeometry args={[size[0] * 0.52, size[1] * 1.2, size[2] * 0.16]} /><meshStandardMaterial color="#bac6cc" metalness={0.48} /></mesh>}</>;
    }
    case 'organizer': return <><mesh position={[0, -size[1] * 0.34, 0]}><boxGeometry args={[size[0], size[1] * 0.32, size[2]]} /><meshStandardMaterial color="#626d74" transparent opacity={0.68} metalness={0.22} roughness={0.35} /></mesh>{[-0.5, 0.5].map((divider) => <mesh key={divider} position={[divider * size[0] * 0.5, size[1] * 0.1, 0]}><boxGeometry args={[size[0] * 0.025, size[1] * 0.62, size[2] * 0.94]} /><meshStandardMaterial color="#a3adb2" transparent opacity={0.72} /></mesh>)}{[-1, 0, 1].map((bay) => <mesh key={`parts-${bay}`} position={[bay * size[0] * 0.29, size[1] * 0.15, 0]}><sphereGeometry args={[size[1] * 0.14, 10, 8]} /><meshStandardMaterial color={bay < 0 ? '#d39b4b' : bay === 0 ? '#49a7a1' : '#cf596b'} roughness={0.5} /></mesh>)}</>;
    case 'desk-lamp-base': return <mesh castShadow receiveShadow><cylinderGeometry args={[size[0] / 2, size[0] / 2, size[1], 32]} /><meshStandardMaterial color={black} metalness={0.66} roughness={0.32} /></mesh>;
    case 'desk-lamp-stem': return <>{<mesh><cylinderGeometry args={[size[0] / 2, size[0] / 2, size[1], 16]} /><meshStandardMaterial color={black} metalness={0.72} roughness={0.28} /></mesh>}<mesh position={[0, size[1] * 0.48, 0]}><sphereGeometry args={[size[0] * 0.95, 12, 10]} /><meshStandardMaterial color="#4b565e" metalness={0.62} /></mesh></>;
    case 'desk-lamp-arm': return <mesh castShadow rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[size[1] / 2, size[1] / 2, size[0], 16]} /><meshStandardMaterial color={black} metalness={0.7} roughness={0.3} /></mesh>;
    case 'desk-lamp-head': return <>{box(black, 0.6, 0.34)}<mesh position={[0, -size[1] * 0.56, 0]}><boxGeometry args={[size[0] * 0.82, size[1] * 0.12, size[2] * 0.78]} /><meshStandardMaterial color="#e6f7f3" emissive="#8ad7d0" emissiveIntensity={0.5} roughness={0.3} /></mesh></>;
    case 'control-panel': return <>{box('#252c32', 0.42, 0.4)}<mesh position={[-size[0] * 0.22, size[1] * 0.62, size[2] * 0.1]}><boxGeometry args={[size[0] * 0.34, size[1] * 0.16, size[2] * 0.4]} /><meshStandardMaterial color="#07171d" roughness={0.3} /></mesh><mesh position={[-size[0] * 0.22, size[1] * 0.72, size[2] * 0.11]}><boxGeometry args={[size[0] * 0.24, size[1] * 0.04, size[2] * 0.03]} /><meshStandardMaterial color="#33ded2" emissive="#0d8f8d" emissiveIntensity={0.55} /></mesh>{[-1, 1].map((side) => <mesh key={side} position={[side * size[0] * 0.07, size[1] * 0.75, size[2] * 0.18]}><cylinderGeometry args={[size[1] * 0.26, size[1] * 0.26, size[1] * 0.42, 16]} /><meshStandardMaterial color={side > 0 ? '#22aeb1' : '#88949b'} metalness={0.38} /></mesh>)}<mesh position={[size[0] * 0.3, size[1] * 0.78, size[2] * 0.18]}><cylinderGeometry args={[size[1] * 0.34, size[1] * 0.34, size[1] * 0.48, 20]} /><meshStandardMaterial color="#aeb8bd" metalness={0.66} roughness={0.32} /></mesh><mesh position={[size[0] * 0.45, size[1] * 0.8, size[2] * 0.15]}><sphereGeometry args={[size[1] * 0.2, 12, 8]} /><meshStandardMaterial color="#39e4c6" emissive="#0da98d" emissiveIntensity={0.7} /></mesh></>;
    case 'pencil-cup': return <><mesh position={[0, size[1] * 0.12, 0]}><cylinderGeometry args={[size[0] / 2, size[0] * 0.42, size[1] * 0.76, 24, 1, true]} /><meshStandardMaterial color="#3d484f" metalness={0.5} roughness={0.46} side={2} /></mesh>{[-1, 0, 1].map((x) => <mesh key={x} position={[x * size[0] * 0.18, size[1] * 0.95, 0]} rotation={[0, 0, x * 0.1]}><cylinderGeometry args={[0.003, 0.003, size[1] * 0.72, 8]} /><meshStandardMaterial color={x === 0 ? '#d7b45f' : '#607e9a'} /></mesh>)}</>;
    case 'desk-mug': return <><mesh><cylinderGeometry args={[size[0] * 0.48, size[0] * 0.38, size[1] * 0.84, 24, 1, true]} /><meshStandardMaterial color="#e4e2dc" roughness={0.25} side={2} /></mesh><mesh position={[size[0] * 0.53, 0, 0]}><torusGeometry args={[size[0] * 0.28, size[0] * 0.065, 10, 20]} /><meshStandardMaterial color="#d5d4cf" roughness={0.25} /></mesh><mesh position={[0, size[1] * 0.43, 0]}><cylinderGeometry args={[size[0] * 0.43, size[0] * 0.43, 0.002, 24]} /><meshStandardMaterial color="#433c35" roughness={0.5} /></mesh></>;
    case 'screwdriver': return <><mesh position={[0, size[1] * 0.26, 0]}><cylinderGeometry args={[size[0] * 0.48, size[0] * 0.65, size[1] * 0.48, 12]} /><meshStandardMaterial color="#dc7544" roughness={0.58} /></mesh><mesh position={[0, -size[1] * 0.28, 0]}><cylinderGeometry args={[size[0] * 0.12, size[0] * 0.12, size[1] * 0.54, 8]} /><meshStandardMaterial color="#aab5bc" metalness={0.78} roughness={0.28} /></mesh></>;
    case 'jumper-wire': return <mesh><torusGeometry args={[size[0] * 0.36, size[1] * 0.2, 8, 32, Math.PI * 1.5]} /><meshStandardMaterial color={item.color} roughness={0.38} /></mesh>;
    case 'usb-cable': return <>{<mesh><torusGeometry args={[size[0] * 0.36, size[1] * 0.22, 8, 40, Math.PI * 1.7]} /><meshStandardMaterial color="#30383f" roughness={0.55} /></mesh>}<mesh position={[size[0] * 0.4, 0, 0]}><boxGeometry args={[size[0] * 0.12, size[1] * 0.65, size[2] * 0.6]} /><meshStandardMaterial color="#a9b4ba" metalness={0.65} /></mesh></>;
    case 'small-pcb': return <>{box('#278f79', 0.08, 0.62)}{[-1, 0, 1].map((i) => <mesh key={i} position={[i * size[0] * 0.24, size[1] * 0.8, 0]}><boxGeometry args={[size[0] * 0.14, size[1] * 1.5, size[2] * 0.34]} /><meshStandardMaterial color="#17232a" metalness={0.25} /></mesh>)}</>;
    case 'notebook': return <>{box('#426875', 0.02, 0.62)}<mesh position={[0, size[1] * 0.62, size[2] * 0.03]}><boxGeometry args={[size[0] * 0.88, size[1] * 0.08, size[2] * 0.72]} /><meshStandardMaterial color="#d8d1bd" roughness={0.8} /></mesh><mesh position={[-size[0] * 0.43, size[1] * 0.7, 0]}><boxGeometry args={[size[0] * 0.05, size[1] * 0.12, size[2] * 0.95]} /><meshStandardMaterial color="#22343c" /></mesh></>;
    default: return box();
  }
}

function PartGeometry({ item, size }: { item: CatalogComponent; size: Vec3 }) {
  if (item.kind === 'fixture') return <WorkbenchPartGeometry item={item} size={size} />;
  if (item.kind === 'wheel') return <Wheel size={size} />;
  if (item.kind === 'motor') return <Motor size={size} />;
  if (item.kind === 'distance-sensor') return <DistanceSensor size={size} />;
  if (item.kind === 'line-sensor') return <LineSensor size={size} />;
  if (item.kind === 'servo') return <Servo size={size} />;
  return <>
    <mesh><boxGeometry args={size} /><meshStandardMaterial color={item.color} metalness={item.kind === 'chassis' ? 0.52 : 0.12} roughness={item.kind === 'chassis' ? 0.42 : 0.65} /></mesh>
    {item.kind === 'controller' && <BoardDetails size={size} boardId={item.id} />}
    {item.kind === 'chassis' && <>
      <mesh position={[0, size[1] * 0.57, 0]}><boxGeometry args={[size[0] * 0.88, size[1] * 0.12, size[2] * 0.84]} /><meshStandardMaterial color="#319cb1" metalness={0.34} roughness={0.4} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * size[0] * 0.45, size[1] * 0.63, 0]}><boxGeometry args={[size[0] * 0.07, size[1] * 0.24, size[2] * 0.94]} /><meshStandardMaterial color="#d4e0e6" metalness={0.72} roughness={0.32} /></mesh>)}
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`standoff-${x}-${z}`} position={[x * size[0] * 0.34, size[1] * 0.76, z * size[2] * 0.34]}><cylinderGeometry args={[size[1] * 0.12, size[1] * 0.12, size[1] * 0.3, 12]} /><meshStandardMaterial color="#c6d0d6" metalness={0.76} roughness={0.28} /></mesh>))}
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`${x}-${z}`} position={[x * size[0] * 0.43, size[1] * 0.58, z * size[2] * 0.42]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[size[1] * 0.14, size[1] * 0.14, size[1] * 0.14, 12]} /><meshStandardMaterial color="#dbe3e7" metalness={0.72} /></mesh>))}
      <mesh position={[0, -size[1] * 0.28, size[2] * 0.44]}><boxGeometry args={[size[0] * 0.46, size[1] * 0.35, size[2] * 0.08]} /><meshStandardMaterial color="#1a2933" metalness={0.2} /></mesh>
    </>}
    {item.kind === 'mount' && <>
      <mesh position={[0, size[1] * 0.46, 0]}><boxGeometry args={[size[0] * 0.72, size[1] * 0.12, size[2] * 0.72]} /><meshStandardMaterial color="#d2dce2" metalness={0.58} roughness={0.36} /></mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * size[0] * 0.38, size[1] * 0.3, 0]}><boxGeometry args={[size[0] * 0.12, size[1] * 0.58, size[2] * 0.74]} /><meshStandardMaterial color="#aab9c2" metalness={0.62} roughness={0.35} /></mesh>)}
      <mesh position={[0, size[1] * 0.72, 0]}><boxGeometry args={[size[0] * 0.7, size[1] * 0.1, size[2] * 0.12]} /><meshStandardMaterial color="#c0ccd3" metalness={0.58} roughness={0.36} /></mesh>
    </>}
  </>;
}

function PartMesh({ part, selected, mode, snap, onSelect, onTransform, children }: PartMeshProps) {
  const item = CATALOG.find((component) => component.id === part.componentId) as CatalogComponent;
  const size = item.sizeMeters.map((value, index) => value * part.scale[index]) as Vec3;
  const [target, setTarget] = useState<Group | null>(null);
  const targetRef = useCallback((node: Group | null) => setTarget(node), []);
  const renderPosition = (value: Vec3) => value;
  return <>
    <group ref={targetRef} position={renderPosition(part.positionMeters)} rotation={part.rotationRadians} castShadow receiveShadow onClick={(event) => { event.stopPropagation(); onSelect(part.instanceId); }}>
      <PartGeometry item={item} size={size}/>
      {selected && <mesh><boxGeometry args={size.map((value) => value * 1.14) as Vec3} /><meshBasicMaterial color="#09abc2" wireframe transparent opacity={0.72} depthTest={false} /></mesh>}
      {children}
    </group>
    {selected && target && <TransformControls object={target} mode={mode} size={0.68} space="local" translationSnap={snap ? 0.005 : null} rotationSnap={snap ? Math.PI / 12 : null} onObjectChange={() => onTransform(part.instanceId, target.position.toArray() as Vec3, [target.rotation.x, target.rotation.y, target.rotation.z])}/>}
  </>;
}

interface WorldProps {
  parts: RobotAssemblyPart[];
  selectedId: string | null;
  mode: TransformMode;
  snap: boolean;
  select: (id: string) => void;
  transform: (id: string, position: Vec3, rotation: Vec3) => void;
}
function World({ parts, selectedId, mode, snap, select, transform }: WorldProps) {
  const isWorkbench = parts.some((part) => part.componentId === 'desk-top');
  const renderPart = (part: RobotAssemblyPart): ReactNode => <PartMesh key={part.instanceId} part={part} selected={part.instanceId === selectedId} mode={mode} snap={snap} onSelect={select} onTransform={transform}>
    {parts.filter((child) => child.parentId === part.instanceId).map(renderPart)}
  </PartMesh>;
  return <>
    <color attach="background" args={['#edf3f8']} />
    <ambientLight intensity={0.9} />
    <directionalLight position={[0.4, 0.8, 0.6]} intensity={1.8} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <hemisphereLight args={['#f5faff', '#8598a7', 0.55]} />
    {parts.filter((part) => part.parentId === null).map(renderPart)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={isWorkbench ? [0.6, -0.002, 0.325] : [0, -0.002, 0]} receiveShadow><planeGeometry args={[isWorkbench ? 3 : 2, isWorkbench ? 3 : 2]} /><shadowMaterial transparent opacity={0.12} /></mesh>
    <gridHelper args={isWorkbench ? [1.8, 36, '#91a8b8', '#d2dce5'] : [0.6, 24, '#91a8b8', '#d2dce5']} position={isWorkbench ? [0.6, -0.001, 0.325] : [0, -0.001, 0]} />
    {!isWorkbench && <axesHelper args={[0.12]} />}
    <OrbitControls makeDefault enableDamping={false} minDistance={isWorkbench ? 0.75 : 0.22} maxDistance={isWorkbench ? 4 : 1.8} target={isWorkbench ? [0.6, 0.58, 0.325] : [0, 0.035, 0]} />
  </>;
}

export function RoboticsScene({ parts, selectedId, mode, snap, select, transform }: WorldProps) {
  const isWorkbench = parts.some((part) => part.componentId === 'desk-top');
  return <Canvas frameloop="demand" dpr={[1, 1.5]} shadows camera={{ position: isWorkbench ? [1.82, 1.42, 1.55] : [0.45, 0.34, 0.48], fov: isWorkbench ? 42 : 42 }} gl={{ powerPreference: 'low-power', antialias: true }} aria-label="3D viewport untuk merakit robot">
    <World parts={parts} selectedId={selectedId} mode={mode} snap={snap} select={select} transform={transform}/>
  </Canvas>;
}
