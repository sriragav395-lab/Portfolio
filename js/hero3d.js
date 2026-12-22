/**
 * Lightweight Three.js 3D Neural Network & Data Sphere Visual
 * Includes automatic graceful fallback to 2D canvas if WebGL is unavailable.
 */
(function () {
  const canvas = document.getElementById('hero3dCanvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = canvas.parentElement;

  function initFallback2D() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let angle = 0;

    function render2D() {
      const size = frame.clientWidth || 360;
      canvas.width = size;
      canvas.height = size;
      const cx = size / 2;
      const cy = size / 2;
      const r = size * 0.34;

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(cx, cy);

      // Outer orbital rings
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.48, angle * 0.6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.48, -angle * 0.6 + 1.1, 0, Math.PI * 2);
      ctx.stroke();

      // Core nodes
      const nodes = [];
      const count = 14;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + angle;
        const rad = r * (0.68 + 0.22 * Math.sin(i * 2 + angle * 2));
        nodes.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
      }

      ctx.strokeStyle = 'rgba(37, 99, 235, 0.42)';
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if ((i + j) % 3 === 0) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n, idx) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, idx % 2 === 0 ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? '#00E5FF' : '#8B5CF6';
        ctx.fill();
      });

      ctx.restore();
      if (!prefersReducedMotion) {
        angle += 0.008;
        requestAnimationFrame(render2D);
      }
    }
    render2D();
  }

  if (typeof window.THREE === 'undefined') {
    initFallback2D();
    return;
  }

  try {
    const THREE = window.THREE;
    const width = frame.clientWidth || 420;
    const height = frame.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const group = new THREE.Group();
    scene.add(group);

    // Wireframe Icosahedron Neural Core
    const coreGeo = new THREE.IcosahedronGeometry(1.45, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const coreWire = new THREE.Mesh(coreGeo, wireMat);
    group.add(coreWire);

    // Inner Glowing Polyhedron
    const innerGeo = new THREE.OctahedronGeometry(0.82, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    group.add(innerMesh);

    // Neural Nodes on Vertices
    const posAttr = coreGeo.attributes.position;
    const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const cyanNodeMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const purpleNodeMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6 });

    const seen = new Set();
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        const node = new THREE.Mesh(nodeGeo, seen.size % 3 === 0 ? purpleNodeMat : cyanNodeMat);
        node.position.set(x, y, z);
        group.add(node);
      }
    }

    // Orbiting Data Ring Particles
    const ringCount = 90;
    const ringGeo = new THREE.BufferGeometry();
    const ringPos = new Float32Array(ringCount * 3);
    for (let i = 0; i < ringCount; i++) {
      const t = (i / ringCount) * Math.PI * 2;
      const radius = 2.05 + (Math.random() - 0.5) * 0.25;
      ringPos[i * 3] = Math.cos(t) * radius;
      ringPos[i * 3 + 1] = (Math.random() - 0.5) * 0.45;
      ringPos[i * 3 + 2] = Math.sin(t) * radius;
    }
    ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
    const ringMat = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: 0.055,
      transparent: true,
      opacity: 0.78,
    });
    const ringPoints = new THREE.Points(ringGeo, ringMat);
    ringPoints.rotation.x = 0.42;
    ringPoints.rotation.z = -0.25;
    group.add(ringPoints);

    let targetRotX = 0;
    let targetRotY = 0;

    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 0.6;
      const ny = (e.clientY / window.innerHeight - 0.5) * 0.6;
      targetRotY = nx;
      targetRotX = ny;
    }, { passive: true });

    window.addEventListener('resize', () => {
      const w = frame.clientWidth || 420;
      const h = frame.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });

    function animate() {
      if (!prefersReducedMotion) {
        coreWire.rotation.y += 0.004;
        coreWire.rotation.x += 0.002;
        innerMesh.rotation.y -= 0.007;
        ringPoints.rotation.y += 0.003;

        group.rotation.y += (targetRotY - group.rotation.y) * 0.05;
        group.rotation.x += (targetRotX - group.rotation.x) * 0.05;
        requestAnimationFrame(animate);
      }
      renderer.render(scene, camera);
    }

    animate();
  } catch (err) {
    initFallback2D();
  }
})();
