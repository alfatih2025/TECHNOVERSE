import { OrbitControls } from '@react-three/drei/core/OrbitControls';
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

function BoardDetails({ size }: { size: Vec3 }) {
  return <>
    <mesh position={[0, size[1] / 2 + 0.001, 0]}><boxGeometry args={[size[0] * 0.86, 0.002, size[2] * 0.78]} /><meshStandardMaterial color="#278f79" roughness={0.72} /></mesh>
    <mesh position={[0, size[1] / 2 + 0.003, 0]}><boxGeometry args={[size[0] * 0.34, 0.004, size[2] * 0.38]} /><meshStandardMaterial color="#162b32" roughness={0.52} /></mesh>
    <mesh position={[size[0] * 0.31, size[1] / 2 + 0.004, size[2] * 0.26]}><boxGeometry args={[size[0] * 0.18, 0.004, size[2] * 0.14]} /><meshStandardMaterial color="#d4dce0" metalness={0.45} roughness={0.38} /></mesh>
    {Array.from({ length: 8 }, (_, index) => <group key={index} position={[(index - 3.5) * size[0] * 0.082, size[1] / 2 + 0.004, size[2] * 0.37]}>
      <mesh><boxGeometry args={[size[0] * 0.035, 0.004, size[2] * 0.12]} /><meshStandardMaterial color="#d5d9d6" metalness={0.3} /></mesh>
      <mesh position={[0, 0.004, 0]}><boxGeometry args={[size[0] * 0.018, 0.004, size[2] * 0.09]} /><meshStandardMaterial color="#ceb86e" metalness={0.55} /></mesh>
    </group>)}
  </>;
}

function Wheel({ size }: { size: Vec3 }) {
  const radius = size[1] / 2;
  return <group rotation={[0, 0, Math.PI / 2]}>
    <mesh><cylinderGeometry args={[radius, radius, size[0], 24]} /><meshStandardMaterial color="#1d2a34" roughness={0.88} /></mesh>
    <mesh><torusGeometry args={[radius * 0.73, radius * 0.2, 10, 24]} /><meshStandardMaterial color="#344b5a" metalness={0.38} roughness={0.45} /></mesh>
    <mesh><cylinderGeometry args={[radius * 0.37, radius * 0.37, size[0] * 1.08, 20]} /><meshStandardMaterial color="#a7b6c1" metalness={0.74} roughness={0.3} /></mesh>
    <mesh position={[0, size[0] * 0.56, 0]}><cylinderGeometry args={[radius * 0.11, radius * 0.11, size[0] * 0.24, 12]} /><meshStandardMaterial color="#e2b966" metalness={0.5} /></mesh>
  </group>;
}

function Motor({ size }: { size: Vec3 }) {
  return <>
    <mesh position={[0, 0, size[2] * 0.08]}><boxGeometry args={[size[0] * 0.78, size[1] * 0.78, size[2] * 0.58]} /><meshStandardMaterial color="#d99b39" metalness={0.28} roughness={0.48} /></mesh>
    <mesh position={[0, 0, -size[2] * 0.31]}><cylinderGeometry args={[size[1] * 0.38, size[1] * 0.38, size[2] * 0.38, 20]} /><meshStandardMaterial color="#b8c2c8" metalness={0.7} roughness={0.35} /></mesh>
    <mesh position={[0, 0, -size[2] * 0.54]}><cylinderGeometry args={[size[1] * 0.11, size[1] * 0.11, size[2] * 0.2, 12]} /><meshStandardMaterial color="#e6c36d" metalness={0.55} /></mesh>
    <mesh position={[0, size[1] * 0.36, size[2] * 0.1]}><boxGeometry args={[size[0] * 0.42, size[1] * 0.16, size[2] * 0.29]} /><meshStandardMaterial color="#293b46" metalness={0.5} /></mesh>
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
    {[-0.28, 0, 0.28].map((fraction) => <group key={fraction} position={[fraction * size[0], -size[1] * 0.54, -size[2] * 0.3]}>
      <mesh><cylinderGeometry args={[size[1] * 0.24, size[1] * 0.24, size[1] * 0.42, 12]} /><meshStandardMaterial color="#151d24" /></mesh>
      <mesh position={[0, -size[1] * 0.18, 0]}><sphereGeometry args={[size[1] * 0.13, 10, 8]} /><meshStandardMaterial color="#d9e4e9" metalness={0.5} /></mesh>
    </group>)}
  </>;
}

function Servo({ size }: { size: Vec3 }) {
  return <>
    <mesh><boxGeometry args={size} /><meshStandardMaterial color="#b74458" roughness={0.58} /></mesh>
    <mesh position={[0, size[1] * 0.55, 0]}><cylinderGeometry args={[size[0] * 0.23, size[0] * 0.23, size[1] * 0.18, 16]} /><meshStandardMaterial color="#d4dce1" metalness={0.65} /></mesh>
    <mesh position={[0, size[1] * 0.69, 0]} rotation={[0, 0, Math.PI / 2]}><boxGeometry args={[size[0] * 0.12, size[1] * 0.12, size[2] * 1.55]} /><meshStandardMaterial color="#edf0f2" roughness={0.5} /></mesh>
    <mesh position={[0, size[1] * 0.76, 0]}><cylinderGeometry args={[size[0] * 0.08, size[0] * 0.08, size[1] * 0.12, 12]} /><meshStandardMaterial color="#71838e" metalness={0.45} /></mesh>
  </>;
}

function PartGeometry({ item, size }: { item: CatalogComponent; size: Vec3 }) {
  if (item.kind === 'wheel') return <Wheel size={size} />;
  if (item.kind === 'motor') return <Motor size={size} />;
  if (item.kind === 'distance-sensor') return <DistanceSensor size={size} />;
  if (item.kind === 'line-sensor') return <LineSensor size={size} />;
  if (item.kind === 'servo') return <Servo size={size} />;
  return <>
    <mesh><boxGeometry args={size} /><meshStandardMaterial color={item.color} metalness={item.kind === 'chassis' ? 0.42 : 0.12} roughness={item.kind === 'chassis' ? 0.54 : 0.65} /></mesh>
    {item.kind === 'controller' && <BoardDetails size={size} />}
    {item.kind === 'chassis' && <>
      <mesh position={[0, size[1] * 0.57, 0]}><boxGeometry args={[size[0] * 0.83, size[1] * 0.12, size[2] * 0.8]} /><meshStandardMaterial color="#319cb1" metalness={0.24} roughness={0.52} /></mesh>
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`${x}-${z}`} position={[x * size[0] * 0.43, size[1] * 0.58, z * size[2] * 0.42]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[size[1] * 0.14, size[1] * 0.14, size[1] * 0.14, 12]} /><meshStandardMaterial color="#dbe3e7" metalness={0.72} /></mesh>))}
      <mesh position={[0, -size[1] * 0.28, size[2] * 0.44]}><boxGeometry args={[size[0] * 0.46, size[1] * 0.35, size[2] * 0.08]} /><meshStandardMaterial color="#1a2933" metalness={0.2} /></mesh>
    </>}
    {item.kind === 'mount' && <mesh position={[0, size[1] * 0.6, 0]}><boxGeometry args={[size[0] * 0.74, size[1] * 0.18, size[2] * 0.72]} /><meshStandardMaterial color="#c0ccd3" metalness={0.58} roughness={0.36} /></mesh>}
  </>;
}

function PartMesh({ part, selected, mode, snap, onSelect, onTransform, children }: PartMeshProps) {
  const item = CATALOG.find((component) => component.id === part.componentId) as CatalogComponent;
  const size = item.sizeMeters.map((value, index) => value * part.scale[index]) as Vec3;
  const [target, setTarget] = useState<Group | null>(null);
  const targetRef = useCallback((node: Group | null) => setTarget(node), []);
  const renderPosition = (value: Vec3) => value;
  return <>
    <group ref={targetRef} position={renderPosition(part.positionMeters)} rotation={part.rotationRadians} onClick={(event) => { event.stopPropagation(); onSelect(part.instanceId); }}>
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
  const renderPart = (part: RobotAssemblyPart): ReactNode => <PartMesh key={part.instanceId} part={part} selected={part.instanceId === selectedId} mode={mode} snap={snap} onSelect={select} onTransform={transform}>
    {parts.filter((child) => child.parentId === part.instanceId).map(renderPart)}
  </PartMesh>;
  return <>
    <color attach="background" args={['#edf3f8']} />
    <ambientLight intensity={1.7} />
    <directionalLight position={[2, 4, 3]} intensity={2.1} />
    <hemisphereLight args={['#f5faff', '#9dadbb', 0.65]} />
    {parts.filter((part) => part.parentId === null).map(renderPart)}
    <gridHelper args={[0.6, 24, '#91a8b8', '#d2dce5']} position={[0, -0.001, 0]} />
    <axesHelper args={[0.12]} />
    <OrbitControls makeDefault enableDamping={false} minDistance={0.22} maxDistance={1.8} target={[0, 0.035, 0]} />
  </>;
}

export function RoboticsScene({ parts, selectedId, mode, snap, select, transform }: WorldProps) {
  return <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [0.45, 0.34, 0.48], fov: 42 }} gl={{ powerPreference: 'low-power', antialias: true }} aria-label="3D viewport untuk merakit robot">
    <World parts={parts} selectedId={selectedId} mode={mode} snap={snap} select={select} transform={transform}/>
  </Canvas>;
}
