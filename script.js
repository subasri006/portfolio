/* ==========================================================================
   SUBASRI M — PORTFOLIO VANILLA JAVASCRIPT (ES6+)
   Typewriter Animation, Intersection Observers, Sticky Nav & Form UI
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ----------------------------------------------------------------------
       0. HERO ENTRANCE ANIMATIONS
       ---------------------------------------------------------------------- */
    const heroElements = document.querySelectorAll('.hero-section .fade-in, .hero-section .reveal');
    heroElements.forEach(el => el.classList.add('active'));

    /* ----------------------------------------------------------------------
       0.5. EMAILJS INITIALIZATION
       ----------------------------------------------------------------------
       NOTE FOR USER: Replace "YOUR_PUBLIC_KEY" below with your actual EmailJS Public Key.
       Get it from EmailJS Dashboard -> Account -> Public Key.
       ---------------------------------------------------------------------- */
    if (typeof emailjs !== 'undefined') {
        // REPLACE "YOUR_PUBLIC_KEY" WITH YOUR ACTUAL EMAILJS PUBLIC KEY
        emailjs.init("Fq1ee1DXn8nhvscpG");
    }

    /* ----------------------------------------------------------------------
       1. HERO TYPEWRITER ANIMATION LOOP (Starts on Home, restarts on revisit)
       ---------------------------------------------------------------------- */
    const typewriterElement = document.getElementById('typewriter-text');
    let typewriterTimer = null;

    const phrases = [
        "AI & Data Science Student",
        "Full-Stack Developer",
        "Problem Solver"
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function stopTypewriter() {
        if (typewriterTimer !== null) {
            clearTimeout(typewriterTimer);
            typewriterTimer = null;
        }
    }

    function typeLoop() {
        if (!typewriterElement) return;
        const currentPhrase = phrases[phraseIndex];
        let typeSpeed = 100;

        if (isDeleting) {
            typewriterElement.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 50; // Deleting speed
        } else {
            typewriterElement.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 100; // Typing speed
        }

        if (!isDeleting && charIndex === currentPhrase.length) {
            isDeleting = true;
            typeSpeed = 2000; // Pause at end of phrase
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            typeSpeed = 400; // Pause before typing next phrase
        }

        typewriterTimer = setTimeout(typeLoop, typeSpeed);
    }

    function restartTypewriter() {
        if (!typewriterElement) return;
        stopTypewriter();
        phraseIndex = 0;
        charIndex = 0;
        isDeleting = false;
        typewriterElement.textContent = '';
        typeLoop();
    }

    /* ----------------------------------------------------------------------
       2. STICKY NAVBAR SHADOW & MOBILE HAMBURGER MENU
       ---------------------------------------------------------------------- */
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    function closeMobileMenu() {
        if (hamburger) {
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        }
        if (navMenu) {
            navMenu.classList.remove('active');
        }
    }

    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 40);
        });
    }

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            hamburger.classList.toggle('active', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });
    }

    /* ----------------------------------------------------------------------
       3. SCROLL REVEAL OBSERVER (Re-triggered per page visit)
       ---------------------------------------------------------------------- */
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    });

    function triggerPageReveals(pageEl) {
        const reveals = pageEl.querySelectorAll('.reveal');
        reveals.forEach(el => {
            revealObserver.unobserve(el);
            el.classList.remove('active');
        });
        // Force reflow so display:none -> display:block transitions re-run cleanly
        void pageEl.offsetWidth;
        requestAnimationFrame(() => {
            reveals.forEach(el => revealObserver.observe(el));
        });
    }

    /* ----------------------------------------------------------------------
       4. HASH-BASED MULTI-PAGE ROUTER (ONE PAGE AT A TIME, NO RELOAD)
       ---------------------------------------------------------------------- */
    const VALID_PAGES = ['home', 'about', 'skills', 'internship', 'projects', 'education', 'contact'];
    const pages = Array.from(document.querySelectorAll('.page[id]'));
    let currentPageId = null;

    function resolvePageIdFromHash(hashStr) {
        const raw = (hashStr || '').replace(/^#/, '').trim().toLowerCase();
        return VALID_PAGES.includes(raw) ? raw : 'home';
    }

    function updateActiveNav(pageId) {
        navLinks.forEach(link => {
            const isMatch = link.getAttribute('href') === `#${pageId}`;
            link.classList.toggle('active', isMatch);
            if (isMatch) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function showPage(targetId) {
        const pageId = VALID_PAGES.includes(targetId) ? targetId : 'home';
        const nextPage = document.getElementById(pageId);
        if (!nextPage) return;

        closeMobileMenu();

        // Close certificate lightbox if open during navigation (e.g. Back/Forward)
        const openLightbox = document.getElementById('certificate-lightbox');
        if (openLightbox && openLightbox.classList.contains('open')) {
            openLightbox.classList.remove('open');
            openLightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }

        // Remove .active from all .page containers, add .active ONLY to matching page
        pages.forEach(page => page.classList.remove('active'));
        nextPage.classList.add('active');
        currentPageId = pageId;

        updateActiveNav(pageId);

        // Scroll instantly to top of viewport
        window.scrollTo(0, 0);
        if (navbar) {
            navbar.classList.remove('scrolled');
        }

        // Re-trigger page transition and .reveal animations cleanly every visit
        nextPage.style.animation = 'none';
        void nextPage.offsetWidth;
        nextPage.style.animation = '';

        triggerPageReveals(nextPage);

        // Restart hero typewriter when returning to Home, stop when leaving
        if (pageId === 'home') {
            restartTypewriter();
        } else {
            stopTypewriter();
        }

        nextPage.focus({ preventScroll: true });
    }

    // Intercept all internal hash links targeting a page (navbar, logo, Contact Me button, footer logo)
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        const targetId = link.getAttribute('href').slice(1);
        if (!VALID_PAGES.includes(targetId)) return;

        link.addEventListener('click', (e) => {
            e.preventDefault();
            closeMobileMenu();
            if (window.location.hash !== `#${targetId}`) {
                window.location.hash = targetId;
            }
            showPage(targetId);
        });
    });

    window.addEventListener('hashchange', () => {
        const nextId = resolvePageIdFromHash(window.location.hash);
        if (nextId !== currentPageId) {
            showPage(nextId);
        }
    });

    // Show initial page from URL hash (defaults to "home")
    showPage(resolvePageIdFromHash(window.location.hash));

    /* ----------------------------------------------------------------------
       5.5. MAGNETIC HOVER EFFECT ("View on GitHub" CTA)
       ---------------------------------------------------------------------- */
    function initMagneticButton() {
        const btn = document.getElementById('github-magnetic-btn');
        if (!btn) return;

        const maxOffset = 6; // Max 6px magnetic displacement

        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            // Calculate cursor position relative to button center
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const deltaX = e.clientX - centerX;
            const deltaY = e.clientY - centerY;

            // Map delta to maxOffset
            const moveX = (deltaX / (rect.width / 2)) * maxOffset;
            const moveY = (deltaY / (rect.height / 2)) * maxOffset;

            btn.style.transition = 'transform 0.1s ease-out';
            btn.style.transform = `translate(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            // Spring return to original position
            btn.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
            btn.style.transform = 'translate(0px, 0px)';
        });
    }

    initMagneticButton();

    /* ----------------------------------------------------------------------
       6. CONTACT FORM VALIDATION & EMAILJS SUBMIT HANDLER
       ---------------------------------------------------------------------- */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');

        const nameError = document.getElementById('name-error');
        const emailError = document.getElementById('email-error');
        const messageError = document.getElementById('message-error');

        // Email validation helper function
        const isValidEmail = (emailStr) => {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr);
        };

        // Clear error styling dynamically on typing
        [nameInput, emailInput, messageInput].forEach(input => {
            if (input) {
                input.addEventListener('input', () => {
                    input.classList.remove('invalid');
                    const errSpan = document.getElementById(`${input.id}-error`);
                    if (errSpan) errSpan.textContent = '';
                });
            }
        });

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            let isValid = true;
            const name = nameInput ? nameInput.value.trim() : '';
            const email = emailInput ? emailInput.value.trim() : '';
            const message = messageInput ? messageInput.value.trim() : '';

            // Reset previous validation state
            [nameInput, emailInput, messageInput].forEach(inp => inp && inp.classList.remove('invalid'));
            if (nameError) nameError.textContent = '';
            if (emailError) emailError.textContent = '';
            if (messageError) messageError.textContent = '';

            // 1. Name field validation
            if (!name) {
                isValid = false;
                if (nameInput) nameInput.classList.add('invalid');
                if (nameError) nameError.textContent = 'Name is required.';
            }

            // 2. Email field validation
            if (!email) {
                isValid = false;
                if (emailInput) emailInput.classList.add('invalid');
                if (emailError) emailError.textContent = 'Email address is required.';
            } else if (!isValidEmail(email)) {
                isValid = false;
                if (emailInput) emailInput.classList.add('invalid');
                if (emailError) emailError.textContent = 'Please enter a valid email address.';
            }

            // 3. Message field validation
            if (!message) {
                isValid = false;
                if (messageInput) messageInput.classList.add('invalid');
                if (messageError) messageError.textContent = 'Message is required.';
            }

            // Stop execution if client-side validation fails
            if (!isValid) return;

            const submitBtn = document.getElementById('form-submit-btn');
            const originalBtnContent = submitBtn.innerHTML;

            // Enable loading state on submit button
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span>Sending...</span> <span class="btn-spinner"></span>`;

            /* ----------------------------------------------------------------------
               EMAILJS SEND FUNCTION
               NOTE FOR USER: Replace "YOUR_SERVICE_ID" and "YOUR_TEMPLATE_ID"
               below with your actual EmailJS Service ID and Template ID.
               ---------------------------------------------------------------------- */
            if (typeof emailjs !== 'undefined') {
                // REPLACE "YOUR_SERVICE_ID" AND "YOUR_TEMPLATE_ID" WITH YOUR REAL CREDENTIALS
                emailjs.send("service_p1fp1ct", "template_9feppnd", {
                    from_name: name,
                    from_email: email,
                    message: message
                })
                .then(() => {
                    showToast("Message sent successfully! I'll get back to you soon.", 'success');
                    contactForm.reset();
                })
                .catch((error) => {
                    console.error('EmailJS Submission Error:', error);
                    showToast("Something went wrong, please try again or email me directly.", 'error');
                })
                .finally(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalBtnContent;
                });
            } else {
                console.error('EmailJS SDK not loaded');
                showToast("Something went wrong, please try again or email me directly.", 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnContent;
            }
        });
    }

    /* ----------------------------------------------------------------------
       7. TOAST NOTIFICATION UTILITY
       ---------------------------------------------------------------------- */
    function showToast(message, type = 'success') {
        const toastWrapper = document.getElementById('toast-wrapper');
        if (!toastWrapper) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        let iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
        
        if (type === 'success') {
            iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
        } else if (type === 'error') {
            iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;
        }

        toast.innerHTML = `${iconSvg} <span>${message}</span>`;
        toastWrapper.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.35s ease';
            setTimeout(() => toast.remove(), 350);
        }, 3800);
    }

    /* ----------------------------------------------------------------------
       8. CERTIFICATE LIGHTBOX MODAL (View Only)
       ---------------------------------------------------------------------- */
    const certificateLightbox = document.getElementById('certificate-lightbox');
    const certificatePreview = document.getElementById('certificate-preview');
    const viewCertificateBtn = document.getElementById('view-certificate-btn');
    const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

    if (certificateLightbox && lightboxCloseBtn) {
        let lastFocusedElement = null;
        let previousBodyOverflow = '';

        function openCertificateLightbox(triggerEl) {
            lastFocusedElement = triggerEl || document.activeElement;
            previousBodyOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            certificateLightbox.classList.add('open');
            certificateLightbox.setAttribute('aria-hidden', 'false');
            lightboxCloseBtn.focus();
        }

        function closeCertificateLightbox() {
            if (!certificateLightbox.classList.contains('open')) return;
            certificateLightbox.classList.remove('open');
            certificateLightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = previousBodyOverflow;
            if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
                lastFocusedElement.focus();
            }
        }

        if (viewCertificateBtn) {
            viewCertificateBtn.addEventListener('click', () => {
                openCertificateLightbox(viewCertificateBtn);
            });
        }

        if (certificatePreview) {
            certificatePreview.addEventListener('click', () => {
                openCertificateLightbox(certificatePreview);
            });
            certificatePreview.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openCertificateLightbox(certificatePreview);
                }
            });
        }

        lightboxCloseBtn.addEventListener('click', closeCertificateLightbox);

        certificateLightbox.addEventListener('click', (e) => {
            if (e.target === certificateLightbox) {
                closeCertificateLightbox();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && certificateLightbox.classList.contains('open')) {
                closeCertificateLightbox();
            }
        });
    }
});
