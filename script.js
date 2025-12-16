// --- 1. ORBITAL PLANET (THREE.JS) ---
const initThreeJS = () => {
    const container = document.getElementById('canvas-container');
    if (!container) return; // Only run on pages with the container (Home)

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

    // SHIFT CAMERA TO THE LEFT -> Objects appear to the RIGHT
    camera.position.x = -1.5;
    camera.position.z = 3.5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // -- CORE PLANET --
    const coreGeometry = new THREE.SphereGeometry(1, 32, 32);
    const coreMaterial = new THREE.PointsMaterial({ size: 0.02, color: 0x000000 });
    const planetCore = new THREE.Points(coreGeometry, coreMaterial);
    scene.add(planetCore);

    // -- ORBITAL RING --
    const ringGeometry = new THREE.BufferGeometry();
    const ringParticles = 1000;
    const positions = [];
    for (let i = 0; i < ringParticles; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.4 + Math.random() * 0.8;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = (Math.random() - 0.5) * 0.1;
        positions.push(x, y, z);
    }
    ringGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const ringMaterial = new THREE.PointsMaterial({ size: 0.015, color: 0x000000 });
    const orbitalRing = new THREE.Points(ringGeometry, ringMaterial);

    orbitalRing.rotation.x = Math.PI / 2.5;
    orbitalRing.rotation.y = Math.PI / 6;
    scene.add(orbitalRing);

    // Store refs for theme toggle
    window.planetMaterials = [coreMaterial, ringMaterial];

    // Initial Theme Check
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    window.planetMaterials.forEach(m => m.color.setHex(isDark ? 0xffffff : 0x000000));

    // -- ANIMATION --
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX - window.innerWidth / 2) * 0.0005;
        mouseY = (e.clientY - window.innerHeight / 2) * 0.0005;
    });

    const animate = () => {
        requestAnimationFrame(animate);

        // Rotate Planet
        planetCore.rotation.y += 0.002;
        planetCore.rotation.x += (mouseY - planetCore.rotation.x) * 0.05;
        planetCore.rotation.y += (mouseX - planetCore.rotation.y) * 0.05;

        // Rotate Ring
        orbitalRing.rotation.z -= 0.001;

        renderer.render(scene, camera);
    };
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
};
initThreeJS();

// --- 2. THEME & OTHER LOGIC ---
const themeBtn = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('theme') || 'light';
document.body.setAttribute('data-theme', savedTheme);

if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        if (window.planetMaterials) {
            window.planetMaterials.forEach(m => m.color.setHex(newTheme === 'dark' ? 0xffffff : 0x000000));
        }
    });
}

// Search
const searchInput = document.getElementById('projectSearch');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        document.querySelectorAll('.project-card').forEach(card => {
            const text = card.innerText.toLowerCase();
            card.style.display = text.includes(term) ? 'flex' : 'none';
        });
    });
}

// Validation
const form = document.getElementById('contactForm');
if (form) {
    ['name', 'email', 'message'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const val = localStorage.getItem('draft_' + id);
            if (val) el.value = val;
            el.addEventListener('input', e => localStorage.setItem('draft_' + id, e.target.value));
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
            document.getElementById('emailError').style.display = 'block';
            email.style.borderColor = '#ff3b30';
        } else {
            document.getElementById('emailError').style.display = 'none';
            email.style.borderColor = 'var(--border-color)';
            alert('Sent!');
            form.reset();
            ['name', 'email', 'message'].forEach(id => localStorage.removeItem('draft_' + id));
        }
    });
}

// Cursor & Reveal
const dot = document.querySelector('.cursor-dot');
const outline = document.querySelector('.cursor-outline');

if (dot && outline) {
    window.addEventListener('mousemove', (e) => {
        dot.style.left = `${e.clientX}px`; dot.style.top = `${e.clientY}px`;
        outline.animate({ left: `${e.clientX}px`, top: `${e.clientY}px` }, { duration: 500, fill: "forwards" });
    });
}

const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.style.opacity = 1; e.target.style.transform = 'translateY(0)'; } });
});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// GALLERY LIGHTBOX
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const closeBtn = document.querySelector('.close-lightbox');

if (lightbox && lightboxImg && closeBtn) {
    document.querySelectorAll('.gallery-item img').forEach(img => {
        img.addEventListener('click', () => {
            lightbox.style.display = "block";
            lightboxImg.src = img.src;
        });
    });

    closeBtn.addEventListener('click', () => {
        lightbox.style.display = "none";
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = "none";
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === "Escape" && lightbox.style.display === "block") {
            lightbox.style.display = "none";
        }
    });
}

// Active link handling is now static in HTML, but this function can remain for any dynamic needs or be removed.
function setActive(el) {
    // Current static implementation in HTML handles this.
}
