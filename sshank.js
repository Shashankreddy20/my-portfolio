
(function () {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktopEffects = !reduceMotion && window.matchMedia('(min-width: 881px) and (hover: hover) and (pointer: fine)').matches;
    const nav = document.querySelector('.nav');
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('section[id]');
    const hero = document.querySelector('.hero');
    const progressBar = document.getElementById('scroll-progress');
    const scrollTopBtn = document.getElementById('scrollTop');
    const scrollBehavior = reduceMotion ? 'instant' : 'smooth';
    let activeSection;
    let scrollFrame = 0;

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', event => {
            const target = document.getElementById(anchor.hash.slice(1));
            if (!target) return;
            event.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - nav.offsetHeight - 20;
            window.scrollTo({ top, behavior: scrollBehavior });
        });
    });
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: scrollBehavior });
    });

    function updateScroll() {
        scrollFrame = 0;
        const scrollY = window.scrollY;
        const viewportHeight = window.innerHeight;
        const maxScroll = document.documentElement.scrollHeight - viewportHeight;
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 120;
            if (scrollY >= top && scrollY < top + section.offsetHeight) current = section.id;
        });

        progressBar.style.transform = `scaleX(${maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0})`;
        nav.classList.toggle('scrolled', scrollY > 50);
        scrollTopBtn.classList.toggle('visible', scrollY > 400);
        if (current !== activeSection) {
            activeSection = current;
            navLinks.forEach(link => link.classList.toggle('active', link.hash === '#' + current));
        }
        if (desktopEffects) {
            hero.style.transform = `translateY(${Math.min(scrollY, viewportHeight) * 0.3}px)`;
            hero.style.opacity = Math.max(0, 1 - scrollY / (viewportHeight * 0.8));
        }
    }

    function scheduleScrollUpdate() {
        if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }
    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
    scheduleScrollUpdate();

    if (!('IntersectionObserver' in window)) return;

    if (navigator.pdfViewerEnabled !== false) {
        const previews = new IntersectionObserver(entries => {
            entries.forEach(({ isIntersecting, target: card }) => {
                if (!isIntersecting) return;
                previews.unobserve(card);
                const preview = document.createElement('object');
                preview.className = 'cert-preview';
                preview.type = 'application/pdf';
                preview.data = card.href + '#page=1&zoom=page-width&pagemode=none&toolbar=0&navpanes=0';
                preview.setAttribute('aria-label', 'Certificate preview');
                card.firstElementChild.replaceWith(preview);
            });
        }, { rootMargin: '160px 0px' });

        document.querySelectorAll('.cert-card[href$=".pdf"]').forEach(card => {
            card.firstElementChild.classList.add('cert-preview', 'cert-preview-placeholder');
            card.firstElementChild.setAttribute('aria-hidden', 'true');
            previews.observe(card);
        });
    }

    if (reduceMotion) return;
    document.documentElement.classList.add('motion-ready');

    if (desktopEffects) {
        const canvas = document.getElementById('particles');
        const ctx = canvas.getContext('2d');
        let W, H;
        const particles = [];
        const PARTICLE_COUNT = 36;

        function resizeCanvas() {
            W = canvas.width = window.innerWidth;
            H = canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        class Particle {
            constructor() {
                this.reset();
                this.y = Math.random() * H;
            }
            reset() {
                this.x = Math.random() * W;
                this.y = H + 10;
                this.size = Math.random() * 2.5 + 0.5;
                this.speedY = Math.random() * 0.4 + 0.1;
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.35 + 0.1;
                this.pulse = Math.random() * Math.PI * 2;
            }
            update() {
                this.y -= this.speedY * 2;
                this.x += this.speedX * 2 + Math.sin(this.pulse) * 0.3;
                this.pulse += 0.02;
                if (this.y < -10) this.reset();
            }
            draw() {
                const alpha = this.opacity * (0.6 + 0.4 * Math.sin(this.pulse));
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(61, 211, 255, ${alpha})`;
                ctx.fill();
            }
        }

        for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

        function drawLines() {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const distanceSquared = dx * dx + dy * dy;
                    if (distanceSquared < 10000) {
                        const dist = Math.sqrt(distanceSquared);
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(61,211,255,${0.05 * (1 - dist / 100)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        }

        const interval = 1000 / 30;
        let particleFrame = 0;
        let lastFrame = 0;

        function animateParticles(time) {
            particleFrame = requestAnimationFrame(animateParticles);
            if (time - lastFrame < interval) return;
            lastFrame = time - (time - lastFrame) % interval;
            ctx.clearRect(0, 0, W, H);
            particles.forEach(p => { p.update(); p.draw(); });
            drawLines();
        }

        function updateParticleLoop() {
            if (document.hidden) {
                cancelAnimationFrame(particleFrame);
                particleFrame = 0;
            } else if (!particleFrame) {
                lastFrame = performance.now();
                particleFrame = requestAnimationFrame(animateParticles);
            }
        }
        if (ctx) {
            updateParticleLoop();
            document.addEventListener('visibilitychange', updateParticleLoop);
        }

        const cursor = document.getElementById('cursor');
        const mouse = { x: 0, y: 0 };
        const pos = { x: 0, y: 0 };
        let cursorFrame = 0;
        let pointerInside = false;

        window.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            mouse.x = event.clientX;
            mouse.y = event.clientY;
            if (!pointerInside) {
                pointerInside = true;
                pos.x = mouse.x;
                pos.y = mouse.y;
                cursor.style.display = 'block';
            }
            if (!cursorFrame) cursorFrame = requestAnimationFrame(renderCursor);
        }, { passive: true });

        document.documentElement.addEventListener('pointerleave', () => {
            pointerInside = false;
            cursor.style.display = 'none';
            cancelAnimationFrame(cursorFrame);
            cursorFrame = 0;
        });

        document.querySelectorAll('a, .btn, button, .project, .skill, .contact-link').forEach(element => {
            element.addEventListener('mouseenter', () => cursor.classList.add('big'));
            element.addEventListener('mouseleave', () => cursor.classList.remove('big'));
        });

        function renderCursor() {
            cursorFrame = 0;
            pos.x += (mouse.x - pos.x) * 0.18;
            pos.y += (mouse.y - pos.y) * 0.18;
            cursor.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
            if (Math.abs(mouse.x - pos.x) > 0.5 || Math.abs(mouse.y - pos.y) > 0.5) {
                cursorFrame = requestAnimationFrame(renderCursor);
            }
        }
    }

    const roleEl = document.querySelector('.hero-role');
    if (roleEl) {
        const fullText = roleEl.textContent.trim();
        roleEl.innerHTML = '<span class="typing-cursor"></span>';
        let charIndex = 0;
        function typeChar() {
            if (charIndex < fullText.length) {
                const cursorSpan = roleEl.querySelector('.typing-cursor');
                roleEl.insertBefore(document.createTextNode(fullText[charIndex]), cursorSpan);
                charIndex++;
                setTimeout(typeChar, 45 + Math.random() * 35);
            }
        }
        setTimeout(typeChar, 600);
    }


    const revealEls = document.querySelectorAll('.section, .quote-section, .contact-grid, .hero-cta');
    revealEls.forEach(el => {
        if (!el.classList.contains('reveal') && !el.classList.contains('reveal-scale') && !el.classList.contains('reveal-left')) {
            el.classList.add('reveal');
        }
    });

    const revObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => revObs.observe(el));

    const skillObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const skills = entry.target.querySelectorAll('.skill');
                skills.forEach((sk, i) => {
                    setTimeout(() => sk.classList.add('pop-in'), i * 80);
                });
                skillObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    document.querySelectorAll('.skills-grid').forEach(grid => skillObs.observe(grid));

    const titleObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('line-animate');
                titleObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.section-title').forEach(t => titleObs.observe(t));

    document.querySelectorAll('.project').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * 100;
            const y = ((e.clientY - r.top) / r.height) * 100;
            card.style.setProperty('--mx', x + '%');
            card.style.setProperty('--my', y + '%');
        });
    });

    const projObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const projects = entry.target.querySelectorAll('.project');
                projects.forEach((proj, i) => {
                    proj.style.opacity = '0';
                    proj.style.transform = 'translateY(30px)';
                    proj.style.transition = 'opacity 0.6s cubic-bezier(.16,1,.3,1), transform 0.6s cubic-bezier(.16,1,.3,1)';
                    setTimeout(() => {
                        proj.style.opacity = '1';
                        proj.style.transform = 'translateY(0)';
                    }, i * 120 + 100);
                });
                projObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    const projGrid = document.querySelector('.projects-grid');
    if (projGrid) projObs.observe(projGrid);

    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            const r = this.getBoundingClientRect();
            const size = Math.max(r.width, r.height);
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - r.left - size / 2) + 'px';
            ripple.style.top = (e.clientY - r.top - size / 2) + 'px';
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });

    const photo = document.querySelector('.photo');
    if (desktopEffects && photo) {
        photo.addEventListener('mousemove', e => {
            const r = photo.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
            const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
            photo.style.transform = `translate3d(${dx * 10}px, ${dy * 10}px, 0) rotate3d(${-dy}, ${dx}, 0, ${Math.sqrt(dx * dx + dy * dy) * 14}deg) scale(1.04)`;
        });
        photo.addEventListener('mouseleave', () => {
            photo.style.transform = '';
        });
    }

    // ========== CONTACT LINKS STAGGER ==========
    const contactObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const items = entry.target.querySelectorAll('.contact-link');
                items.forEach((item, i) => {
                    item.style.opacity = '0';
                    item.style.transform = 'translateX(-20px)';
                    item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateX(0)';
                    }, i * 120 + 200);
                });
                contactObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.25 });
    const contactLinks = document.querySelector('.contact-links');
    if (contactLinks) contactObs.observe(contactLinks);

    // ========== HERO CONTACT ITEMS STAGGER ==========
    const heroContactItems = document.querySelectorAll('.hero-contact-item');
    heroContactItems.forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateX(-20px)';
        item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateX(0)';
        }, i * 100 + 800);
    });

    // ========== COUNTER ANIMATION (for future stats) ==========
    window.animateCounter = function (el, target, duration = 2000) {
        let start = 0;
        const step = (timestamp) => {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            el.textContent = Math.floor(progress * target);
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    // ========== MAGNETIC BUTTONS ==========
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            const x = e.clientX - r.left - r.width / 2;
            const y = e.clientY - r.top - r.height / 2;
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
            btn.style.transition = 'transform 0.4s cubic-bezier(.16,1,.3,1)';
            setTimeout(() => { btn.style.transition = ''; }, 400);
        });
    });

    // ========== TAGLINE GRADIENT GLOW DATA ATTRIBUTE ==========
    const gradientText = document.querySelector('.hero-tagline .gradient-text');
    if (gradientText) {
        gradientText.setAttribute('data-text', gradientText.textContent);
    }

    // ========== EDUCATION CARDS STAGGER ==========
    const eduObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const cards = entry.target.querySelectorAll('.edu-card');
                cards.forEach((card, i) => {
                    card.style.opacity = '0';
                    card.style.transform = 'translateX(-40px) scale(0.95)';
                    card.style.transition = 'opacity 0.7s cubic-bezier(.16,1,.3,1), transform 0.7s cubic-bezier(.16,1,.3,1)';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateX(0) scale(1)';
                    }, i * 150 + 100);
                });
                eduObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    const eduTimeline = document.querySelector('.education-timeline');
    if (eduTimeline) eduObs.observe(eduTimeline);

    // ========== CERTIFICATE CARDS FLIP-IN ==========
    const certObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const certs = entry.target.querySelectorAll('.cert-card');
                certs.forEach((card, i) => {
                    card.style.opacity = '0';
                    card.style.transform = 'rotateY(90deg) scale(0.8)';
                    card.style.transition = 'opacity 0.6s ease, transform 0.7s cubic-bezier(.16,1,.3,1)';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'rotateY(0) scale(1)';
                    }, i * 130 + 100);
                });
                certObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    const certGrid = document.querySelector('.cert-grid');
    if (certGrid) certObs.observe(certGrid);

    // ========== ACHIEVEMENT ITEMS SLIDE-IN ==========
    const achObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const items = entry.target.querySelectorAll('.achievement-item');
                items.forEach((item, i) => {
                    item.style.opacity = '0';
                    item.style.transform = 'translateX(50px)';
                    item.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(.16,1,.3,1)';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateX(0)';
                    }, i * 150 + 200);
                });
                achObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });
    const achList = document.querySelector('.achievements-list');
    if (achList) achObs.observe(achList);

    // ========== TRAINING CARD EXPAND ==========
    const trainObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                card.style.opacity = '0';
                card.style.transform = 'scaleY(0.6) translateY(20px)';
                card.style.transformOrigin = 'top center';
                card.style.transition = 'opacity 0.7s ease, transform 0.8s cubic-bezier(.16,1,.3,1)';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scaleY(1) translateY(0)';
                }, 150);
                trainObs.unobserve(card);
            }
        });
    }, { threshold: 0.2 });
    const trainCard = document.querySelector('.training-card');
    if (trainCard) trainObs.observe(trainCard);

    // ========== TILT 3D ON HOVER — ALL INTERACTIVE CARDS ==========
    document.querySelectorAll('.edu-card, .cert-card, .achievement-item, .training-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
            const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
            card.style.transform = `perspective(600px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) scale(1.02)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'transform 0.5s cubic-bezier(.16,1,.3,1)';
            setTimeout(() => { card.style.transition = ''; }, 500);
        });
    });

    // ========== MOUSE TRAIL SPARKLES (desktop only) ==========
    if (desktopEffects) {
        let sparkleThrottle = 0;
        document.addEventListener('mousemove', e => {
            const now = Date.now();
            if (now - sparkleThrottle < 60) return;
            sparkleThrottle = now;
            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.style.left = e.clientX + 'px';
            sparkle.style.top = e.clientY + 'px';
            sparkle.style.setProperty('--dx', (Math.random() - 0.5) * 40 + 'px');
            sparkle.style.setProperty('--dy', (Math.random() - 0.5) * 40 + 'px');
            document.body.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 800);
        });
    }

    // ========== NAV BRAND BOUNCE ON CLICK ==========
    const navBrand = document.querySelector('.nav-brand');
    if (navBrand) {
        navBrand.addEventListener('click', () => {
            navBrand.style.animation = 'none';
            void navBrand.offsetWidth; // reflow
            navBrand.style.animation = 'brandBounce 0.6s cubic-bezier(.68,-.55,.265,1.55)';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ========== SECTION LABEL GLOW PULSE ==========
    const labelObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('glow-pulse');
                labelObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.section-label').forEach(l => labelObs.observe(l));

    // ========== SKILL BAR SHIMMER ON HOVER ==========
    document.querySelectorAll('.skill').forEach(skill => {
        skill.addEventListener('mouseenter', () => {
            skill.classList.add('shimmer-active');
        });
        skill.addEventListener('animationend', () => {
            skill.classList.remove('shimmer-active');
        });
    });

    // ========== SCROLL-TRIGGERED COUNTER FOR EDUCATION SCORES ==========
    const scoreObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const scores = entry.target.querySelectorAll('.edu-score');
                scores.forEach(score => {
                    const text = score.textContent;
                    const match = text.match(/([\d.]+)/);
                    if (match) {
                        const target = parseFloat(match[1]);
                        const prefix = text.slice(0, text.indexOf(match[1]));
                        const suffix = text.slice(text.indexOf(match[1]) + match[1].length);
                        const isFloat = text.includes('.');
                        let startTime = null;
                        function animate(ts) {
                            if (!startTime) startTime = ts;
                            const progress = Math.min((ts - startTime) / 1500, 1);
                            const eased = 1 - Math.pow(1 - progress, 3);
                            const val = eased * target;
                            score.textContent = prefix + (isFloat ? val.toFixed(2) : Math.floor(val)) + suffix;
                            if (progress < 1) requestAnimationFrame(animate);
                        }
                        requestAnimationFrame(animate);
                    }
                });
                scoreObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    const eduSection = document.querySelector('#education');
    if (eduSection) scoreObs.observe(eduSection);

    // ========== QUOTE TYPEWRITER ==========
    const quoteText = document.querySelector('.quote-text');
    if (quoteText) {
        const quoteObs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const text = quoteText.textContent;
                    quoteText.textContent = '';
                    quoteText.style.visibility = 'visible';
                    let i = 0;
                    function typeQuote() {
                        if (i < text.length) {
                            quoteText.textContent += text[i];
                            i++;
                            setTimeout(typeQuote, 30 + Math.random() * 20);
                        }
                    }
                    typeQuote();
                    quoteObs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        quoteObs.observe(quoteText);
    }

    // ========== AURORA GRADIENT BLOB BEHIND HERO ==========
    const auroraBlob = document.createElement('div');
    auroraBlob.className = 'aurora-blob';
    const heroEl = document.querySelector('.hero');
    if (heroEl) heroEl.appendChild(auroraBlob);

    // ========== NAV LINK HOVER SOUND WAVE ==========
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('mouseenter', () => {
            link.classList.add('nav-wave');
        });
        link.addEventListener('animationend', () => {
            link.classList.remove('nav-wave');
        });
    });

    // ========== FLOATING EMOJI BURST ON ACHIEVEMENT HOVER ==========
    document.querySelectorAll('.achievement-item, .cert-card').forEach(el => {
        el.addEventListener('mouseenter', () => {
            for (let i = 0; i < 5; i++) {
                const emoji = document.createElement('span');
                emoji.className = 'float-emoji';
                emoji.textContent = ['✨', '🎯', '🚀', '⭐', '💡', '🔥'][Math.floor(Math.random() * 6)];
                emoji.style.left = (Math.random() * 80 + 10) + '%';
                emoji.style.animationDuration = (0.8 + Math.random() * 0.6) + 's';
                emoji.style.animationDelay = (i * 0.06) + 's';
                el.style.position = 'relative';
                el.appendChild(emoji);
                setTimeout(() => emoji.remove(), 1500);
            }
        });
    });

    // ========== GLITCH TEXT ON HERO NAME HOVER ==========
    const heroName = document.querySelector('.hero-name');
    if (heroName) {
        heroName.addEventListener('mouseenter', () => {
            heroName.classList.add('glitch-active');
        });
        heroName.addEventListener('mouseleave', () => {
            heroName.classList.remove('glitch-active');
        });
    }

    // ========== SECTION DIVIDER ANIMATED DOTS ==========
    document.querySelectorAll('.section + .section').forEach(section => {
        const dots = document.createElement('div');
        dots.className = 'section-dots';
        dots.innerHTML = '<span></span><span></span><span></span>';
        section.prepend(dots);
    });

    // ========== SMOOTH MORPH ON STATUS BADGE ==========
    const badge = document.querySelector('.status-badge');
    if (badge) {
        const texts = ['Open to Internships', 'Available for Work', 'Ready to Collaborate'];
        let badgeIndex = 0;
        setInterval(() => {
            badge.style.opacity = '0';
            badge.style.transform = 'translateY(-8px)';
            setTimeout(() => {
                badgeIndex = (badgeIndex + 1) % texts.length;
                // Keep the dot span
                badge.innerHTML = '<span class="status-dot"></span>' + texts[badgeIndex];
                badge.style.opacity = '1';
                badge.style.transform = 'translateY(0)';
            }, 300);
        }, 3500);
    }

    // ========== SKILL ICON COLOR CYCLE ==========
    document.querySelectorAll('.skill').forEach((skill, i) => {
        const icon = skill.querySelector('.skill-icon');
        if (icon) {
            const hue = (i * 30) % 360;
            icon.style.background = `hsl(${hue}, 80%, 60%)`;
            icon.style.boxShadow = `0 0 6px hsla(${hue}, 80%, 60%, 0.4)`;
        }
    });

    // ========== TILT WHOLE PAGE ON DEVICE ORIENTATION (disabled — causes mobile jank) ==========

})();
