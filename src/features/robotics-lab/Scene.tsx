import { OrbitControls } from '@react-three/drei/core/OrbitControls';
import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import type { CatalogComponent, RobotAssemblyPart } from './model';
import { CATALOG } from './model';

function PartMesh({ part, selected, onSelect, children }: { part: RobotAssemblyPart; selected: boolean; onSelect: (id: string) => void; children: React.ReactNode }) {
  const item = CATALOG.find((component) => component.id === part.componentId) as CatalogComponent;
  const size = item.sizeMeters.map((value, index) => value * part.scale[index]) as [number, number, number];
  const color = selected ? '#55dce7' : item.color;
  const common = { onClick: (event: { stopPropagation: () => void }) => { event.stopPropagation(); onSelect(part.instanceId); } };
  const material = <meshStandardMaterial color={color} roughness={0.48} metalness={item.kind === 'motor' || item.kind === 'wheel' ? 0.42 : 0.15} />;
  return <group position={part.positionMeters} rotation={part.rotationRadians}>
    {item.kind === 'wheel' ? <mesh {...common} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[size[0] / 2, size[0] / 2, size[1], 16]} />{material}</mesh>
      : item.kind === 'motor' || item.kind === 'servo' ? <mesh {...common}><cylinderGeometry args={[size[0] / 2, size[0] / 2, size[1], 10]} />{material}</mesh>
        : item.kind === 'distance-sensor' ? <group {...common}><mesh><boxGeometry args={size} />{material}</mesh><mesh position={[-size[0] * 0.27, 0, size[2] * 0.53]}><cylinderGeometry args={[size[1] * 0.55, size[1] * 0.55, size[2] * 0.2, 12]} /><meshStandardMaterial color="#c7e9f4" metalness={0.6} /></mesh><mesh position={[size[0] * 0.27, 0, size[2] * 0.53]}><cylinderGeometry args={[size[1] * 0.55, size[1] * 0.55, size[2] * 0.2, 12]} /><meshStandardMaterial color="#c7e9f4" metalness={0.6} /></mesh></group>
          : <mesh {...common}><boxGeometry args={size} />{material}</mesh>}
    {selected && <mesh><boxGeometry args={size.map((value) => value * 1.12) as [number, number, number]} /><meshBasicMaterial color="#5de0ee" wireframe transparent opacity={0.75} /></mesh>}
    {children}
  </group>;
}

function World({ parts, selectedId, select }: { parts: RobotAssemblyPart[]; selectedId: string | null; select: (id: string) => void }) {
  const renderPart = (part: RobotAssemblyPart): React.ReactNode => <PartMesh key={part.instanceId} part={part} selected={part.instanceId === selectedId} onSelect={select}>
    {parts.filter((child) => child.parentId === part.instanceId).map(renderPart)}
  </PartMesh>;
  return <>
    <color attach="background" args={['#0b1320']} />
    <ambientLight intensity={1.5} />
    <directionalLight position={[2, 4, 3]} intensity={2} />
    <group rotation={[0, 0, 0]}>
      {parts.filter((part) => part.parentId === null).map(renderPart)}
    </group>
    <gridHelper args={[0.6, 12, '#477080', '#1b3543']} position={[0, -0.001, 0]} />
    <axesHelper args={[0.16]} />
    <OrbitControls makeDefault enableDamping={false} minDistance={0.22} maxDistance={1.8} target={[0, 0.035, 0]} />
  </>;
}

export function RoboticsScene({ parts, selectedId, select }: { parts: RobotAssemblyPart[]; selectedId: string | null; select: (id: string) => void }) {
  return <Canvas dpr={[1, 1.5]} camera={{ position: [0.45, 0.34, 0.48], fov: 42 }} gl={{ powerPreference: 'low-power', antialias: true }} aria-label="3D viewport untuk merakit robot">
    <Suspense fallback={null}><World parts={parts} selectedId={selectedId} select={select} /></Suspense>
  </Canvas>;
}
