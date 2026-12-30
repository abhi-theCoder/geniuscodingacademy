document.querySelectorAll(".scrollbar-hide").forEach(el => {
    el.style.overflowX = "auto";
    el.style.scrollbarWidth = "none";
});

const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const closeBtn = document.getElementById('close-btn');

function toggleMenu() {
    mobileMenu.classList.toggle('-translate-x-full');
}

menuBtn.addEventListener('click', toggleMenu);
closeBtn.addEventListener('click', toggleMenu);

//Three.js code
function startHeroAnimation() {
    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

    const renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById("threejs-canvas"),
        alpha: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);

    // Particle system
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 500;
    const positions = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 10;
    }

    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particlesMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.05 });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    camera.position.z = 5;

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        particles.rotation.y += 0.001;
        renderer.render(scene, camera);
    }
    animate();

    // Handle resizing
    window.addEventListener("resize", () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
    });
}

// The particles are decorative, so fetch Three.js only after the page has loaded
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.addEventListener("load", () => {
        const three = document.createElement("script");
        three.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
        three.onload = startHeroAnimation;
        document.body.appendChild(three);
    });
}

//Scroll carousel
function autoScrollCarousel(carouselId, intervalTime) {
    const carousel = document.getElementById(carouselId);
    const cards = carousel.children;
    let index = 0;
    let interval;
    let isTouching = false;
    let startX, scrollLeft;

    function scrollToNext() {
        if (isTouching || !cards.length) return; // Skip while the user is swiping or there are no courses

        if (index >= cards.length) {
            index = 0; // Reset to the first card after reaching the end
        }
        const cardWidth = cards[index].offsetWidth + 24; // Card width + spacing
        carousel.scrollTo({
            left: index * cardWidth,
            behavior: "smooth"
        });
        index++;
    }

    function startAutoScroll() {
        interval = setInterval(scrollToNext, intervalTime);
    }

    function stopAutoScroll() {
        clearInterval(interval);
    }

    // Touch event handlers
    function handleTouchStart(e) {
        isTouching = true;
        stopAutoScroll();
        startX = e.touches[0].pageX - carousel.offsetLeft;
        scrollLeft = carousel.scrollLeft;
    }

    function handleTouchMove(e) {
        if (!isTouching) return;
        const x = e.touches[0].pageX - carousel.offsetLeft;
        const walk = (x - startX) * 1.5; // Adjust scroll speed
        carousel.scrollLeft = scrollLeft - walk;
    }

    function handleTouchEnd() {
        isTouching = false;
        startAutoScroll();
    }

    // Start scrolling initially
    startAutoScroll();

    // Stop auto-scroll on hover
    carousel.addEventListener("mouseenter", stopAutoScroll);
    // Resume auto-scroll when hover is removed
    carousel.addEventListener("mouseleave", startAutoScroll);

    // Touch event listeners
    carousel.addEventListener("touchstart", handleTouchStart);
    carousel.addEventListener("touchmove", handleTouchMove);
    carousel.addEventListener("touchend", handleTouchEnd);
}

// index.html starts both carousels once the courses have loaded


document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault(); // Prevent URL from changing
        const targetId = this.getAttribute("href").substring(1); // Remove #
        const target = document.getElementById(targetId);

        if (target) {
            window.scrollTo({
                top: target.offsetTop - 50, // Adjust for fixed headers
                behavior: "smooth"
            });

            // Update URL without reloading
            history.pushState(null, null, `#${targetId}`);
        }
    });
});

let cart = JSON.parse(localStorage.getItem('cart')) || [];

function addToCart(courseId, courseName, price, imgSrc, btn) {
    const isAdded = cart.find(item => item.id === courseId);
    if (!isAdded) {
        cart.push({ id: courseId, name: courseName, price, imgSrc });
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    if (btn) {
        btn.textContent = 'View Cart';
        btn.onclick = () => window.location.href = './cart.html';
    } else {
        window.location.href = './cart.html';
    }
}

// Auto-update button label if already in cart
// Check if user is logged in to swap "Login" with "Dashboard"
window.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (user && token) {
        // Desktop
        const navLinks = document.getElementById('nav-links');
        const loginLink = navLinks.querySelector('a[href="./login.html"]');
        if (loginLink) {
            loginLink.href = './dashboard.html';
            loginLink.textContent = 'Dashboard';
        }

        const joinBtn = document.querySelector('nav > a[href="./register.html"]');
        if (joinBtn) {
            joinBtn.href = './dashboard.html';
            joinBtn.textContent = 'My Account';
        }

        // Mobile
        const mobileMenu = document.getElementById('mobile-menu');
        const mobileLogin = mobileMenu.querySelector('a[href="./login.html"]');
        if (mobileLogin) {
            mobileLogin.href = './dashboard.html';
            mobileLogin.textContent = 'Dashboard';
        }

        const mobileJoin = mobileMenu.querySelector('a[href="./register.html"]');
        if (mobileJoin) {
            mobileJoin.href = './dashboard.html';
            mobileJoin.textContent = 'My Account';
        }
    }

    document.querySelectorAll('button').forEach(btn => {
        const onClickAttr = btn.getAttribute('onclick');
        if (onClickAttr && onClickAttr.includes('addToCart')) {
            const courseMatch = onClickAttr.match(/addToCart\('([^']+)'/);
            if (courseMatch && cart.find(item => item.name === courseMatch[1])) {
                btn.textContent = 'View Cart';
                btn.onclick = (e) => {
                    e.preventDefault();
                    window.location.href = './cart.html';
                };
            }
        }
    });
});

// Flip through the years in "For College Students in Any Year"
const yearWord = document.getElementById('year-word');
if (yearWord && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const years = ['Any', '1st', '2nd', '3rd', '4th'];
    let yearIndex = 0;

    setInterval(async () => {
        if (document.hidden) return;

        await yearWord.animate([
            { transform: 'none', opacity: 1, filter: 'blur(0)' },
            { transform: 'translateY(-70%) rotateX(80deg)', opacity: 0, filter: 'blur(4px)' }
        ], { duration: 280, easing: 'ease-in' }).finished;

        yearIndex = (yearIndex + 1) % years.length;
        yearWord.textContent = years[yearIndex];

        yearWord.animate([
            { transform: 'translateY(80%) rotateX(-80deg) scale(0.8)', opacity: 0, filter: 'blur(4px)' },
            { transform: 'translateY(-12%) scale(1.15)', opacity: 1, filter: 'blur(0)', offset: 0.65 },
            { transform: 'none', opacity: 1, filter: 'blur(0)' }
        ], { duration: 520, easing: 'ease-out' });
    }, 2000);
}
