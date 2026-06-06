// --- 1. Scene Setup ---
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 3;
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// --- 2. Create 3D Holographic Geometry ---
const particlesCount = 1500;
const positions = new Float32Array(particlesCount * 3);

// Form a particle sphere shell
for(let i = 0; i < particlesCount * 3; i += 3) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = 1.15; // Sphere Radius

    positions[i]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i + 2] = r * Math.cos(phi);
}

const particlesGeometry = new THREE.BufferGeometry();
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// Particle Materials & Shading
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.012,
    color: 0x00f3ff,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending
});

const particleSystem = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particleSystem);

// --- 3. Interactive Mouse Intercept Vectors ---
let mouseX = 0;
let mouseY = 0;

window.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) - 0.5;
    mouseY = (event.clientY / window.innerHeight) - 0.5;
});

// --- 4. Scroll-Based Dynamic Transitions ---
let scrollY = window.scrollY;

window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
});

// --- 5. Real-time Render & Animation Loop ---
const clock = new THREE.Clock();

const tick = () => {
    const elapsedTime = clock.getElapsedTime();

    // Constant passive baseline spin
    particleSystem.rotation.y = elapsedTime * 0.05;

    // Interactive mouse parallax fluid tracking
    particleSystem.rotation.x += (mouseY * 0.5 - particleSystem.rotation.x) * 0.1;
    particleSystem.rotation.y += (mouseX * 0.5 - particleSystem.rotation.y) * 0.1;

    // Dynamic Scroll Mutations (shifts mesh position/scale across sections)
    const normalizedScroll = scrollY / window.innerHeight;
    particleSystem.position.x = normalizedScroll * 0.8; 
    particleSystem.scale.set(1 - normalizedScroll * 0.15, 1 - normalizedScroll * 0.15, 1 - normalizedScroll * 0.15);

    // Render frame pipeline
    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};

tick();

// --- 6. Viewport Adaptive Responsiveness ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});