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
       1. HERO TYPEWRITER ANIMATION LOOP
       ---------------------------------------------------------------------- */
    const typewriterElement = document.getElementById('typewriter-text');
    if (typewriterElement) {
        const phrases = [
            "AI & Data Science Student",
            "Full-Stack Developer",
            "Problem Solver"
        ];
        
        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let typeSpeed = 100;

        function typeLoop() {
            const currentPhrase = phrases[phraseIndex];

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

            setTimeout(typeLoop, typeSpeed);
        }

        typeLoop();
    }

    /* ----------------------------------------------------------------------
       2. STICKY NAVBAR & SCROLL ACTIVE SECTION HIGHLIGHTING
       ---------------------------------------------------------------------- */
    const navbar = document.getElementById('navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');
    const backToTopBtn = document.getElementById('back-to-top');

    function handleWindowScroll() {
        // Sticky Header Shadow
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active Section Link Highlight
        let currentActiveSection = '';
        const scrollPosition = window.scrollY + 180;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentActiveSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentActiveSection}`) {
                link.classList.add('active');
            }
        });

        // Back to top button visibility
        if (backToTopBtn) {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        }
    }

    window.addEventListener('scroll', handleWindowScroll);

    /* ----------------------------------------------------------------------
       3. HAMBURGER MENU DRAWER FOR MOBILE NAVIGATION
       ---------------------------------------------------------------------- */
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    /* ----------------------------------------------------------------------
       4. SCROLL REVEAL ANIMATIONS (Intersection Observer API)
       ---------------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.reveal');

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

    revealElements.forEach(el => revealObserver.observe(el));

    /* ----------------------------------------------------------------------
       5. BACK TO TOP BUTTON
       ---------------------------------------------------------------------- */
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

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
});
