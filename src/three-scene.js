import * as THREE from 'three';
import { gsap } from 'gsap';

export function initThreeScene() {
  const canvas = document.querySelector('#webgl-canvas');
  if (!canvas) return;

  // Scene setup
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a051b, 0.035);

  // Camera setup
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 8);

  // Renderer setup
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Handle Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const pointLight1 = new THREE.PointLight(0x00e5ff, 2, 50); // Cyan
  pointLight1.position.set(5, 5, 5);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xff007f, 2, 50); // Pink
  pointLight2.position.set(-5, -5, 5);
  scene.add(pointLight2);

  // 1. Create Glow Texture for Particles
  function createGlowTexture() {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 32;
    pCanvas.height = 32;
    const ctx = pCanvas.getContext('2d');
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(0, 229, 255, 0.8)'); // Cyan core
    gradient.addColorStop(0.5, 'rgba(156, 39, 176, 0.4)'); // Purple outer
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(pCanvas);
  }
  const particleTexture = createGlowTexture();

  // 2. Generate Interactive Particle Field
  const particleCount = 2500;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);

  const colorPalette = [
    new THREE.Color(0x00e5ff), // Cyan
    new THREE.Color(0x9c27b0), // Purple
    new THREE.Color(0xff007f), // Hot Pink
  ];

  for (let i = 0; i < particleCount; i++) {
    // Distribute in a cylinder-like tunnel structure extending along Y axis (which matches scrolling down)
    const theta = Math.random() * Math.PI * 2;
    const radius = 2 + Math.random() * 8;
    const y = (Math.random() - 0.5) * 35; // height along vertical axis

    positions[i * 3] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * radius;

    // Colors
    const randomColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    colors[i * 3] = randomColor.r;
    colors[i * 3 + 1] = randomColor.g;
    colors[i * 3 + 2] = randomColor.b;

    // Sizes
    sizes[i] = 0.08 + Math.random() * 0.15;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    map: particleTexture
  });

  const particleSystem = new THREE.Points(geometry, particleMaterial);
  scene.add(particleSystem);

  // 3. Central Core Mesh (Torus Knot - representing Harinath K)
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, -6, 0); // Positioned near Section 1 & 2 (About/Skills)
  scene.add(coreGroup);

  const coreGeometry = new THREE.TorusKnotGeometry(1.2, 0.35, 120, 16);
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x9c27b0,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  coreGroup.add(coreMesh);

  // Inner solid glowing sphere
  const innerSphereGeom = new THREE.SphereGeometry(0.8, 32, 32);
  const innerSphereMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.4
  });
  const innerSphere = new THREE.Mesh(innerSphereGeom, innerSphereMat);
  coreGroup.add(innerSphere);

  // 4. Interactive Orbital Rings (Skills Section Visualizer)
  const orbitsGroup = new THREE.Group();
  orbitsGroup.position.set(0, -14, 0); // Positioned near Section 2 (Skills)
  scene.add(orbitsGroup);

  const ringRadius = [2.5, 4.0, 5.5];
  const ringColors = [0x00e5ff, 0xff007f, 0x9c27b0];
  const orbitPlanes = [];

  ringRadius.forEach((radius, ringIndex) => {
    // Draw the orbital path line
    const orbitGeom = new THREE.RingGeometry(radius - 0.02, radius + 0.02, 64);
    const orbitMat = new THREE.MeshBasicMaterial({
      color: ringColors[ringIndex],
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.15
    });
    const orbitLine = new THREE.Mesh(orbitGeom, orbitMat);
    orbitLine.rotation.x = Math.PI / 2;
    orbitsGroup.add(orbitLine);
    orbitPlanes.push(orbitLine);
  });

  // Skill Nodes definitions
  const skillsData = [
    // Ring 0 (Frontend - Cyan)
    { name: "React", ring: 0, speed: 0.5 },
    { name: "JavaScript", ring: 0, speed: -0.4 },
    { name: "Three.js", ring: 0, speed: 0.6 },
    { name: "CSS3", ring: 0, speed: -0.3 },
    // Ring 1 (Backend - Pink)
    { name: "Java", ring: 1, speed: 0.3 },
    { name: "Spring Boot", ring: 1, speed: -0.25 },
    { name: "Hibernate", ring: 1, speed: 0.35 },
    { name: "Node.js", ring: 1, speed: -0.45 },
    // Ring 2 (Cloud & DevOps - Purple)
    { name: "AWS Cloud", ring: 2, speed: 0.2 },
    { name: "Docker", ring: 2, speed: -0.15 },
    { name: "Kubernetes", ring: 2, speed: 0.25 },
    { name: "Kafka", ring: 2, speed: -0.3 },
    { name: "PostgreSQL", ring: 2, speed: 0.18 }
  ];

  const nodeGeometry = new THREE.SphereGeometry(0.18, 16, 16);
  const skillNodes = [];

  skillsData.forEach((skill, idx) => {
    // Generate initial angle
    const angle = (idx / skillsData.length) * Math.PI * 2 + Math.random();
    const radius = ringRadius[skill.ring];
    const color = ringColors[skill.ring];

    // Create glowing material for sphere node
    const nodeMaterial = new THREE.MeshBasicMaterial({
      color: color,
      wireframe: true,
      transparent: true,
      opacity: 0.8
    });

    const nodeMesh = new THREE.Mesh(nodeGeometry, nodeMaterial);
    
    // Position on orbit ring
    nodeMesh.position.x = Math.cos(angle) * radius;
    nodeMesh.position.z = Math.sin(angle) * radius;
    nodeMesh.position.y = 0;

    orbitsGroup.add(nodeMesh);

    // Save node info for rotation inside render loop
    skillNodes.push({
      mesh: nodeMesh,
      name: skill.name,
      ring: skill.ring,
      radius: radius,
      angle: angle,
      speed: skill.speed,
      pulseSpeed: 1 + Math.random() * 2,
      baseScale: 1
    });
  });

  // Interactivity: Track Mouse & Parallax
  let mouse = { x: 0, y: 0 };
  let targetMouse = { x: 0, y: 0 };

  window.addEventListener('mousemove', (e) => {
    targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // Track Scrolling & Map to Camera
  let currentScroll = 0;
  let targetScroll = 0;

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetScroll = maxScroll > 0 ? window.pageYOffset / maxScroll : 0;
  });

  // Animation Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    // 1. Slow particle drift and rotation
    particleSystem.rotation.y = elapsedTime * 0.03;
    particleSystem.rotation.x = Math.sin(elapsedTime * 0.05) * 0.05;

    // 2. Rotate core meshes
    coreMesh.rotation.x = elapsedTime * 0.15;
    coreMesh.rotation.y = elapsedTime * 0.25;
    innerSphere.rotation.y = -elapsedTime * 0.2;

    // 3. Orbit skill nodes
    skillNodes.forEach((node) => {
      // Rotate angle around center Y axis
      node.angle += node.speed * 0.008;
      node.mesh.position.x = Math.cos(node.angle) * node.radius;
      node.mesh.position.z = Math.sin(node.angle) * node.radius;

      // Vertical hover/float animation
      node.mesh.position.y = Math.sin(elapsedTime * node.pulseSpeed) * 0.08;

      // Pulse color scale
      const scale = node.baseScale + Math.sin(elapsedTime * 3 + node.mesh.position.x) * 0.08;
      node.mesh.scale.set(scale, scale, scale);
    });

    // 4. Smooth interpolation of mouse (parallax) and scroll camera positions
    mouse.x += (targetMouse.x - mouse.x) * 0.08;
    mouse.y += (targetMouse.y - mouse.y) * 0.08;

    currentScroll += (targetScroll - currentScroll) * 0.06;

    // 5. Scroll Camera Mapping
    // Interpolate camera between sections based on currentScroll (0 to 1)
    // Section heights maps:
    // 0.0 - Home
    // 0.25 - About
    // 0.50 - Skills
    // 0.75 - Projects
    // 1.0 - Contact
    
    // We compute camera path points
    // Let's define the paths:
    let camX = 0;
    let camY = 0;
    let camZ = 8;
    let lookAtY = 0;

    if (currentScroll < 0.25) {
      // Interpolate Home -> About
      const p = currentScroll / 0.25;
      camX = THREE.MathUtils.lerp(0, -2.5, p);
      camY = THREE.MathUtils.lerp(0, -5.5, p);
      camZ = THREE.MathUtils.lerp(8, 6.0, p);
      lookAtY = THREE.MathUtils.lerp(0, -6, p);
    } else if (currentScroll < 0.50) {
      // Interpolate About -> Skills
      const p = (currentScroll - 0.25) / 0.25;
      camX = THREE.MathUtils.lerp(-2.5, 0, p);
      camY = THREE.MathUtils.lerp(-5.5, -11.5, p);
      camZ = THREE.MathUtils.lerp(6.0, 7.5, p);
      lookAtY = THREE.MathUtils.lerp(-6, -14, p);
    } else if (currentScroll < 0.75) {
      // Interpolate Skills -> Projects
      const p = (currentScroll - 0.50) / 0.25;
      camX = THREE.MathUtils.lerp(0, 0, p);
      camY = THREE.MathUtils.lerp(-11.5, -23.0, p);
      camZ = THREE.MathUtils.lerp(7.5, 10.0, p);
      lookAtY = THREE.MathUtils.lerp(-14, -23.0, p);
    } else {
      // Interpolate Projects -> Contact
      const p = (currentScroll - 0.75) / 0.25;
      camX = THREE.MathUtils.lerp(0, 0, p);
      camY = THREE.MathUtils.lerp(-23.0, -32.0, p);
      camZ = THREE.MathUtils.lerp(10.0, 4.0, p); // Zoom in close for tunnel effect
      lookAtY = THREE.MathUtils.lerp(-23.0, -32.5, p);
    }

    // Apply mouse parallax
    camera.position.x = camX + mouse.x * 0.7;
    camera.position.y = camY + mouse.y * 0.7;
    camera.position.z = camZ;

    // Dynamically look at the active section center
    const targetLookAt = new THREE.Vector3(0, lookAtY, 0);
    camera.lookAt(targetLookAt);

    renderer.render(scene, camera);
  }

  animate();

  // Reveal loading animation handler
  return {
    scene,
    camera,
    renderer
  };
}
