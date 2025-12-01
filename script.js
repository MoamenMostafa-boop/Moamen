/*
===========================================
    NETALYZE - JAVASCRIPT FUNCTIONALITY
    ملف الوظائف والتفاعلات
===========================================
*/

// ===== SECTION LOADER - تحميل الأقسام المنفصلة =====
async function loadSection(containerId, sectionFile) {
    try {
        const response = await fetch(`sections/${sectionFile}`);
        if (!response.ok) throw new Error(`Failed to load ${sectionFile}`);
        const html = await response.text();
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = html;
        }
    } catch (error) {
        console.error(`Error loading section ${sectionFile}:`, error);
    }
}

// ===== تحميل كل الأقسام عند تحميل الصفحة =====
async function loadAllSections() {
    await Promise.all([
        loadSection('hero-container', 'hero.html'),
        loadSection('whatis-container', 'whatis.html'),
        loadSection('features-container', 'features.html'),
        loadSection('howitworks-container', 'howitworks.html'),
        loadSection('access-container', 'access.html'),
        loadSection('team-container', 'team.html'),
        loadSection('footer-container', 'footer.html')
    ]);
    
    // بعد تحميل كل الأقسام، شغّل باقي السكريبتات
    initializeAllScripts();
}

// ===== تشغيل كل السكريبتات بعد التحميل =====
function initializeAllScripts() {
    // تشغيل تأثير الكتابة
    setTimeout(() => {
        typeWriter();
    }, 500);
    
    // إعادة مراقبة العناصر المتحركة
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const parent = entry.target.parentElement;
                const siblings = Array.from(parent.children).filter(child =>
                    child.classList.contains('fade-in') ||
                    child.classList.contains('slide-in-left') ||
                    child.classList.contains('slide-in-right') ||
                    child.classList.contains('scale-in')
                );
                const index = siblings.indexOf(entry.target);

                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 30);
            }
        });
    }, observerOptions);

    // مراقبة كل العناصر المتحركة
    document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right, .scale-in').forEach(el => {
        observer.observe(el);
    });

    // تشغيل تأثيرات النصوص
    setTimeout(() => {
        const sectionTitles = document.querySelectorAll('.section-title');
        sectionTitles.forEach(title => {
            if (!title.classList.contains('text-reveal')) {
                wrapCharacters(title);
            }
        });

        const textRevealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.querySelectorAll('.char').forEach((el, index) => {
                        el.style.animationDelay = `${index * 0.05}s`;
                    });
                }
            });
        }, { threshold: 0.3 });

        document.querySelectorAll('.text-reveal').forEach(el => {
            textRevealObserver.observe(el);
        });
    }, 500);
    
    // تشغيل Ripple Effect
    setTimeout(() => {
        const rippleButtons = document.querySelectorAll('.btn, .portal-btn');
        rippleButtons.forEach(btn => {
            btn.addEventListener('click', createRipple);
        });
    }, 500);
}

// ===== بدء التحميل عند فتح الصفحة =====
document.addEventListener('DOMContentLoaded', () => {
    loadAllSections();
});

// ===== تأثير الكتابة والحذف - TYPING EFFECT =====
function typeWriter() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement) {
        console.log('Typing element not found, retrying...');
        setTimeout(typeWriter, 500);
        return;
    }

    const text = typingElement.getAttribute('data-text');
    if (!text) {
        console.log('No text attribute found');
        return;
    }
    
    let index = 0;
    let isDeleting = false;

    function type() {
        if (!isDeleting && index < text.length) {
            typingElement.textContent = text.substring(0, index + 1);
            index++;
            setTimeout(type, 150);
        }
        else if (!isDeleting && index === text.length) {
            setTimeout(() => {
                isDeleting = true;
                type();
            }, 2000);
        }
        else if (isDeleting && index > 0) {
            typingElement.textContent = text.substring(0, index - 1);
            index--;
            setTimeout(type, 100);
        }
        else if (isDeleting && index === 0) {
            setTimeout(() => {
                isDeleting = false;
                type();
            }, 500);
        }
    }

    type();
}

// ===== شاشة التحميل - LOADING SCREEN =====
let progress = 0;
let progressInterval;

function updateProgress() {
    const progressBar = document.getElementById('cyberProgress');
    const progressPercent = document.getElementById('progressPercent');

    if (!progressBar || !progressPercent) return;

    if (progress <= 100) {
        progressBar.style.width = progress + '%';
        progressPercent.textContent = progress + '%';
        progress += 1;
    }
}

function initMatrixRain() {
    const canvas = document.getElementById('matrixCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = '01アイウエオカキクケコサシスセソタチツテト';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = new Array(columns).fill(1);

    function draw() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#0ea5e9';
        ctx.font = fontSize + 'px monospace';

        for (let i = 0; i < drops.length; i++) {
            const text = chars[Math.floor(Math.random() * chars.length)];
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    const matrixInterval = setInterval(draw, 33);

    setTimeout(() => {
        clearInterval(matrixInterval);
    }, 1500);
}

window.addEventListener('load', () => {
    initMatrixRain();
    progressInterval = setInterval(updateProgress, 15);

    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
        clearInterval(progressInterval);
    }, 1500);
});

// ===== قائمة الهاتف المحمول - Mobile Menu =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });
}

// ===== Ripple Click Effect =====
function createRipple(event) {
    const button = event.currentTarget;
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();

    const diameter = Math.max(rect.width, rect.height);
    const radius = diameter / 2;

    ripple.style.width = ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - rect.left - radius}px`;
    ripple.style.top = `${event.clientY - rect.top - radius}px`;
    ripple.classList.add('ripple');

    const existingRipple = button.querySelector('.ripple');
    if (existingRipple) {
        existingRipple.remove();
    }

    button.appendChild(ripple);

    setTimeout(() => {
        ripple.remove();
    }, 500);
}

// ===== NAVBAR SCROLL EFFECT =====
let navbarScrollTimeout;
window.addEventListener('scroll', () => {
    if (navbarScrollTimeout) return;

    navbarScrollTimeout = setTimeout(() => {
        const navbar = document.getElementById('navbar');
        if (navbar) {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
        navbarScrollTimeout = null;
    }, 50);
}, { passive: true });

// ===== Scroll Progress Bar =====
let scrollProgressTimeout;

function updateScrollProgress() {
    if (scrollProgressTimeout) return;

    scrollProgressTimeout = setTimeout(() => {
        const scrollProgress = document.getElementById('scrollProgress');
        if (scrollProgress) {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrollPercentage = (scrollTop / scrollHeight) * 100;
            scrollProgress.style.width = scrollPercentage + '%';
        }
        scrollProgressTimeout = null;
    }, 50);
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });

// ===== Scroll to Top Arrow =====
const scrollToTopArrow = document.getElementById('scrollToTopArrow');
let scrollToTopTimeout;

if (scrollToTopArrow) {
    window.addEventListener('scroll', () => {
        if (scrollToTopTimeout) return;

        scrollToTopTimeout = setTimeout(() => {
            if (window.pageYOffset > 500) {
                scrollToTopArrow.classList.add('show');
            } else {
                scrollToTopArrow.classList.remove('show');
            }
            scrollToTopTimeout = null;
        }, 50);
    }, { passive: true });

    scrollToTopArrow.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ===== TEXT REVEAL ANIMATIONS =====
function wrapCharacters(element) {
    const text = element.textContent;
    element.textContent = '';
    element.classList.add('text-reveal');

    text.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = char === ' ' ? '\u00A0' : char;
        span.style.animationDelay = `${index * 0.03}s`;
        element.appendChild(span);
    });
}

// ===== HERO INTERACTIVE PARTICLES =====
function initHeroParticles() {
    const canvas = document.getElementById('heroParticles');
    if (!canvas) {
        console.log('Hero particles canvas not found');
        return;
    }

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particlesArray = [];
    const numberOfParticles = 30;
    const maxDistance = 120;

    let mouse = {
        x: null,
        y: null,
        radius: 120
    };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 3 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.speedY = Math.random() * 2 - 1;
            this.color = 'rgba(14, 165, 233, 0.8)';
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;

            if (mouse.x && mouse.y) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * force * 2;
                    this.y += Math.sin(angle) * force * 2;
                }
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function init() {
        particlesArray.length = 0;
        for (let i = 0; i < numberOfParticles; i++) {
            particlesArray.push(new Particle());
        }
    }

    function connect() {
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a + 1; b < particlesArray.length; b++) {
                const dx = particlesArray[a].x - particlesArray[b].x;
                const dy = particlesArray[a].y - particlesArray[b].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    const opacity = 1 - (distance / maxDistance);
                    ctx.strokeStyle = `rgba(14, 165, 233, ${opacity * 0.3})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    let isAnimating = true;
    function animate() {
        if (!isAnimating) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particlesArray.forEach(particle => {
            particle.update();
            particle.draw();
        });

        connect();
        requestAnimationFrame(animate);
    }

    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            isAnimating = entry.isIntersecting;
            if (isAnimating) animate();
        });
    }, { threshold: 0.1 });

    const heroSection = canvas.closest('.hero');
    if (heroSection) heroObserver.observe(heroSection);

    init();
    animate();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        init();
    });
}

// ===== تشغيل التأثيرات بعد تحميل الصفحة =====
window.addEventListener('load', () => {
    setTimeout(() => {
        initHeroParticles();
    }, 2000);

    setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('%c⚡ NetaLyze Performance', 'color:#0ea5e9;font-size:16px;font-weight:bold');
        console.log(`DOM: ${Math.round(perfData.domContentLoadedEventEnd)}ms`);
        console.log('%c🚀 Built by Moamen, Mahmoud & Moaaz', 'color:#22d3ee;font-style:italic');
    }, 0);
});