export function Floor() {
  return (
    <group>
      <mesh position={[0, -0.02, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#102435" metalness={0.16} roughness={0.9} />
      </mesh>

      <gridHelper args={[36, 36, '#335d79', '#173347']} position={[0, 0.01, 0]} />

      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.15, 48]} />
        <meshStandardMaterial
          color="#15384e"
          emissive="#0f3149"
          emissiveIntensity={0.55}
          metalness={0.35}
          roughness={0.28}
        />
      </mesh>

      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.35, 1.7, 64]} />
        <meshBasicMaterial color="#98efff" opacity={0.92} transparent />
      </mesh>
    </group>
  )
}
