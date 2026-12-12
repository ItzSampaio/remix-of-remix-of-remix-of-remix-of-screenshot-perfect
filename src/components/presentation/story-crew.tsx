import "@react-three/fiber";
import { CREW_ROLES } from "./story";
export type CrewPalette = {
  suit: string;
  rubber: string;
  metal: string;
  visor: string;
  glow: string;
};
/** Swap this component's geometry for a GLB; retain each role's named root. */
export function Mechanic({ role, palette }: { role: string; palette: CrewPalette }) {
  const jack = role.includes("jack");
  return (
    <group name={`mechanic_${role}`}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.32, 4, 8]} />
        <meshStandardMaterial color={palette.suit} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <sphereGeometry args={[0.17, 12, 8]} />
        <meshStandardMaterial color={palette.suit} />
      </mesh>
      <mesh position={[0, 1.03, 0.14]}>
        <boxGeometry args={[0.23, 0.1, 0.05]} />
        <meshStandardMaterial color={palette.visor} metalness={0.7} roughness={0.2} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.11, 0.25, 0]} rotation={[0.2, 0, side * 0.1]}>
            <capsuleGeometry args={[0.07, 0.32, 3, 6]} />
            <meshStandardMaterial color={palette.suit} />
          </mesh>
          <mesh position={[side * 0.22, 0.65, 0.15]} rotation={[1, 0, side * 0.3]}>
            <capsuleGeometry args={[0.06, 0.28, 3, 6]} />
            <meshStandardMaterial color={palette.suit} />
          </mesh>
        </group>
      ))}
      <group name={`tool_${role}`} position={[0, 0.45, 0.36]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, jack ? 0.6 : 0.28, 8]} />
          <meshStandardMaterial color={palette.metal} metalness={0.8} roughness={0.3} />
        </mesh>
        {jack && (
          <mesh position={[0, -0.28, 0.1]}>
            <boxGeometry args={[0.45, 0.07, 0.5]} />
            <meshStandardMaterial color={palette.metal} metalness={0.8} />
          </mesh>
        )}
      </group>
      {!jack && (
        <mesh name={`spark_${role}`} position={[0, 0.45, 0.58]} visible={false}>
          <octahedronGeometry args={[0.12]} />
          <meshBasicMaterial color={palette.glow} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}
export function PitCrew({ palette }: { palette: CrewPalette }) {
  return (
    <group name="pit_crew" visible={false}>
      {CREW_ROLES.map((role) => (
        <Mechanic key={role} role={role} palette={palette} />
      ))}
    </group>
  );
}
