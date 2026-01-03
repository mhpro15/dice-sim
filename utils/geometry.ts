import * as THREE from 'three';

// Define a type that matches what cannon expects for vertices (Triplets)
type Triplet = [number, number, number];

/**
 * Extracts vertices and faces from a Three.js BufferGeometry for Cannon.js ConvexPolyhedron
 */
export const toConvexProps = (geometry: THREE.BufferGeometry): [Triplet[], number[][]] => {
  const positionAttribute = geometry.attributes.position;
  const vertices: Triplet[] = [];
  
  for (let i = 0; i < positionAttribute.count; i++) {
    const x = positionAttribute.getX(i);
    const y = positionAttribute.getY(i);
    const z = positionAttribute.getZ(i);
    vertices.push([x, y, z]);
  }

  const faces: number[][] = [];
  if (geometry.index) {
    for (let i = 0; i < geometry.index.count; i += 3) {
      faces.push([
        geometry.index.getX(i),
        geometry.index.getX(i + 1),
        geometry.index.getX(i + 2),
      ]);
    }
  } else {
    // Non-indexed geometry
    for (let i = 0; i < positionAttribute.count; i += 3) {
      faces.push([i, i + 1, i + 2]);
    }
  }

  return [vertices, faces];
};

// Pre-compute standard dice geometries
export const getDiceGeometry = (type: string): THREE.BufferGeometry => {
    switch (type) {
        case 'D6': return new THREE.BoxGeometry(1.5, 1.5, 1.5);
        case 'D8': return new THREE.OctahedronGeometry(1);
        case 'D12': return new THREE.DodecahedronGeometry(1);
        case 'D20': return new THREE.IcosahedronGeometry(1);
        default: return new THREE.BoxGeometry(1, 1, 1);
    }
}

/**
 * Calculates position and rotation for text on each face of the geometry
 */
export const getFaceData = (geometry: THREE.BufferGeometry) => {
    const pos = geometry.attributes.position;
    const index = geometry.index;
    const groups: { normal: THREE.Vector3, centers: THREE.Vector3[] }[] = [];

    // Helper to process a triangle
    const processTriangle = (a: number, b: number, c: number) => {
        const vA = new THREE.Vector3().fromBufferAttribute(pos, a);
        const vB = new THREE.Vector3().fromBufferAttribute(pos, b);
        const vC = new THREE.Vector3().fromBufferAttribute(pos, c);
        
        const center = new THREE.Vector3().addVectors(vA, vB).add(vC).divideScalar(3);
        const normal = new THREE.Vector3().subVectors(vB, vA).cross(new THREE.Vector3().subVectors(vC, vA)).normalize();

        // Find existing group with similar normal (merges triangles on same face)
        let group = groups.find(g => g.normal.dot(normal) > 0.99);
        if (!group) {
            group = { normal, centers: [] };
            groups.push(group);
        }
        group.centers.push(center);
    }

    if (index) {
        for (let i = 0; i < index.count; i += 3) {
            processTriangle(index.getX(i), index.getX(i+1), index.getX(i+2));
        }
    } else {
        for (let i = 0; i < pos.count; i += 3) {
            processTriangle(i, i+1, i+2);
        }
    }

    // Average centers for each face group to find the true center of the polygon
    const faceData = groups.map((g, i) => {
        const avgCenter = new THREE.Vector3();
        g.centers.forEach(c => avgCenter.add(c));
        avgCenter.divideScalar(g.centers.length);
        
        // Push slightly out along normal to avoid z-fighting with the dice surface
        avgCenter.add(g.normal.clone().multiplyScalar(0.02));

        // Create a dummy object to calculate rotation easily
        const dummy = new THREE.Object3D();
        dummy.position.copy(avgCenter);
        dummy.lookAt(avgCenter.clone().add(g.normal));

        return {
            pos: [avgCenter.x, avgCenter.y, avgCenter.z] as [number, number, number],
            rot: [dummy.rotation.x, dummy.rotation.y, dummy.rotation.z] as [number, number, number],
            id: i + 1
        };
    });

    return faceData;
}