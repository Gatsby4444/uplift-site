/**
 * WebCraft Studio - Script de la page d'accueil
 * 
 * Fonctionnalités :
 * 1. Cursor personnalisé
 * 2. Header dynamique
 * 3. Animations scroll (Intersection Observer)
 * 4. Compteur animé (stats)
 * 5. Menu mobile
 * 6. FAQ Accordion
 * 7. Slider témoignages
 * 8. Modales connexion/inscription
 * 9. Authentification API
 * 10. Gestion des liens Devis
 * 11. Notifications toast
 */


// =============================================================================
// 1. CONFIGURATION ET à‰TAT
// =============================================================================

const API_BASE = '/api';

let elements = {};

let state = {
    isMenuOpen: false,
    isScrolled: false,
    currentModal: null,
    isLoggedIn: false,
    user: null,
    testimonialIndex: 0
};


// =============================================================================
// 2. CURSOR PERSONNALISà‰
// =============================================================================

function setupCustomCursor() {
    const dot = document.getElementById('cursorDot');
    const outline = document.getElementById('cursorOutline');
    
    if (!dot || !outline) return;
    
    // Vérifier si on est sur un device tactile
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    
    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        dot.style.left = mouseX + 'px';
        dot.style.top = mouseY + 'px';
    });
    
    // Animation fluide pour l'outline
    function animateOutline() {
        outlineX += (mouseX - outlineX) * 0.15;
        outlineY += (mouseY - outlineY) * 0.15;
        
        outline.style.left = outlineX + 'px';
        outline.style.top = outlineY + 'px';
        
        requestAnimationFrame(animateOutline);
    }
    animateOutline();
    
    // Effet hover sur les éléments interactifs
    const interactiveElements = document.querySelectorAll('a, button, input, textarea, .service-card, .feature-card, .faq-item');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            outline.classList.add('hover');
            dot.style.transform = 'translate(-50%, -50%) scale(1.5)';
        });
        
        el.addEventListener('mouseleave', () => {
            outline.classList.remove('hover');
            dot.style.transform = 'translate(-50%, -50%) scale(1)';
        });
    });
}


// =============================================================================
// 3. HEADER DYNAMIQUE
// =============================================================================

function setupHeader() {
    const header = elements.header;
    
    const handleScroll = () => {
        const scrollY = window.scrollY;
        const shouldBeScrolled = scrollY > 50;
        
        if (shouldBeScrolled !== state.isScrolled) {
            state.isScrolled = shouldBeScrolled;
            header.classList.toggle('scrolled', shouldBeScrolled);
        }
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}


// =============================================================================
// 4. ANIMATIONS SCROLL (INTERSECTION OBSERVER)
// =============================================================================

function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Déclencher le compteur animé si c'est la section stats
                if (entry.target.classList.contains('hero-stats')) {
                    animateCounters();
                }
            }
        });
    }, observerOptions);
    
    const scrollElements = document.querySelectorAll('[data-scroll]');
    scrollElements.forEach(el => observer.observe(el));
}


// =============================================================================
// 5. COMPTEUR ANIMà‰
// =============================================================================

function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    });
}


// =============================================================================
// 6. MENU MOBILE
// =============================================================================

function setupMobileMenu() {
    const menuBtn = elements.mobileMenuBtn;
    const mobileMenu = elements.mobileMenu;
    
    menuBtn.addEventListener('click', toggleMobileMenu);
    
    // Fermer au clic sur un lien
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Ne pas fermer pour les liens qui ont besoin d'être gérés
            if (link.id !== 'devisMobileLink' && link.id !== 'loginMobileBtn') {
                if (state.isMenuOpen) {
                    toggleMobileMenu();
                }
            }
        });
    });
}

function toggleMobileMenu() {
    state.isMenuOpen = !state.isMenuOpen;
    elements.mobileMenuBtn.classList.toggle('active', state.isMenuOpen);
    elements.mobileMenu.classList.toggle('active', state.isMenuOpen);
    document.body.style.overflow = state.isMenuOpen ? 'hidden' : '';
}


// =============================================================================
// 7. FAQ ACCORDION
// =============================================================================

function setupFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Fermer tous les autres
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
            });
            
            // Toggle l'item cliqué
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}


// =============================================================================
// 8. SLIDER Tà‰MOIGNAGES
// =============================================================================

function setupTestimonialsSlider() {
    const track = document.querySelector('.testimonials-track');
    const cards = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.getElementById('testimonialPrev');
    const nextBtn = document.getElementById('testimonialNext');
    const dotsContainer = document.getElementById('testimonialDots');
    
    if (!track || !cards.length) return;
    
    let currentIndex = 0;
    let cardsPerView = getCardsPerView();
    const totalSlides = Math.ceil(cards.length / cardsPerView);
    
    // Créer les dots
    for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('div');
        dot.className = 'testimonial-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    }
    
    function getCardsPerView() {
        if (window.innerWidth >= 1024) return 3;
        if (window.innerWidth >= 640) return 2;
        return 1;
    }
    
    function goToSlide(index) {
        currentIndex = index;
        const slideWidth = 100 / cardsPerView;
        track.style.transform = `translateX(-${index * slideWidth}%)`;
        
        // Mettre à  jour les dots
        document.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }
    
    function nextSlide() {
        const maxIndex = Math.ceil(cards.length / cardsPerView) - 1;
        goToSlide(currentIndex >= maxIndex ? 0 : currentIndex + 1);
    }
    
    function prevSlide() {
        const maxIndex = Math.ceil(cards.length / cardsPerView) - 1;
        goToSlide(currentIndex <= 0 ? maxIndex : currentIndex - 1);
    }
    
    prevBtn?.addEventListener('click', prevSlide);
    nextBtn?.addEventListener('click', nextSlide);
    
    // Auto-slide
    let autoSlideInterval = setInterval(nextSlide, 5000);
    
    // Pause au hover
    track.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
    track.addEventListener('mouseleave', () => {
        autoSlideInterval = setInterval(nextSlide, 5000);
    });
    
    // Recalculer au resize
    window.addEventListener('resize', () => {
        const newCardsPerView = getCardsPerView();
        if (newCardsPerView !== cardsPerView) {
            cardsPerView = newCardsPerView;
            goToSlide(0);
        }
    });
}


// =============================================================================
// 9. SYSTEME D'AVIS CLIENTS
// =============================================================================

let avisState = {
    currentRating: 0,
    userAvis: null,
    allAvis: []
};

async function loadAvis() {
    const container = document.getElementById('avisContainer');
    if (!container) return;

    container.innerHTML = '<div class="testimonials-loading">Chargement des avis</div>';

    try {
        const response = await fetch(`${API_BASE}/avis`);
        if (!response.ok) throw new Error('Erreur chargement avis');

        const data = await response.json();
        avisState.allAvis = data.avis || [];

        renderAvis();
    } catch (error) {
        console.error('Erreur chargement avis:', error);
        container.innerHTML = '<div class="testimonials-empty">Impossible de charger les avis</div>';
    }
}

function renderAvis() {
    const container = document.getElementById('avisContainer');
    if (!container) return;

    if (avisState.allAvis.length === 0) {
        container.innerHTML = '<div class="testimonials-empty">Aucun avis pour le moment. Soyez le premier a donner votre avis !</div>';
        return;
    }

    container.innerHTML = avisState.allAvis.map(avis => {
        const initials = avis.nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        const stars = generateStars(avis.note);
        const truncated = avis.commentaire.length > 150;
        const displayText = truncated ? avis.commentaire.substring(0, 150) : avis.commentaire;

        return `
            <div class="testimonial-card">
                <div class="testimonial-stars">${stars}</div>
                <p class="testimonial-text ${truncated ? 'truncated' : ''}">${escapeHtml(displayText)}${truncated ? '...' : ''}</p>
                ${truncated ? `<button class="voir-tout-btn" onclick="showAvisDetail(${avis.id})">voir tout</button>` : ''}
                <div class="testimonial-author">
                    <div class="author-avatar">${initials}</div>
                    <div class="author-info">
                        <span class="author-name">${escapeHtml(avis.nom)}</span>
                        <span class="author-role">${formatDate(avis.created_at)}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Reinitialiser le slider apres le rendu
    setupTestimonialsSlider();
}

function generateStars(note) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        const filled = i <= note;
        stars += `<svg width="20" height="20" viewBox="0 0 24 24" fill="${filled ? '#fbbf24' : 'none'}" stroke="${filled ? '#fbbf24' : '#e2e8f0'}" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>`;
    }
    return stars;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showAvisDetail(avisId) {
    const avis = avisState.allAvis.find(a => a.id === avisId);
    if (!avis) return;

    const modal = document.getElementById('avisDetailModal');
    const initials = avis.nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    document.getElementById('avisDetailAvatar').textContent = initials;
    document.getElementById('avisDetailName').textContent = avis.nom;
    document.getElementById('avisDetailDate').textContent = formatDate(avis.created_at);
    document.getElementById('avisDetailStars').innerHTML = generateStars(avis.note);
    document.getElementById('avisDetailContent').textContent = avis.commentaire;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeAvisDetailModal() {
    const modal = document.getElementById('avisDetailModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function setupAvisForm() {
    const openBtn = document.getElementById('openAvisFormBtn');
    const modal = document.getElementById('avisModal');
    const closeBtn = document.getElementById('closeAvisModal');
    const form = document.getElementById('avisForm');
    const textarea = document.getElementById('avisCommentaire');
    const charCounter = document.getElementById('charCounter');

    // Ouvrir le formulaire
    openBtn?.addEventListener('click', async () => {
        if (!state.isLoggedIn) {
            showToast('Vous devez etre connecte pour donner votre avis', 'error');
            openModal('login');
            return;
        }

        // Verifier si l'utilisateur a deja laisse un avis
        try {
            const response = await fetch(`${API_BASE}/avis/user`);
            if (response.ok) {
                const data = await response.json();
                if (data.avis) {
                    showToast('Vous avez deja laisse un avis', 'error');
                    return;
                }
            }
        } catch (error) {
            console.error('Erreur verification avis:', error);
        }

        // Pre-remplir les champs
        if (state.user) {
            document.getElementById('avisNom').value = state.user.name || '';
            document.getElementById('avisEmail').value = state.user.email || '';
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    });

    // Fermer le modal
    closeBtn?.addEventListener('click', closeAvisModal);
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeAvisModal();
    });

    // Compteur de caracteres
    if (textarea && charCounter) {
        textarea.addEventListener('input', () => {
            const length = textarea.value.length;
            const max = 500;
            charCounter.textContent = `${length}/${max}`;

            charCounter.classList.remove('warning', 'limit');
            if (length >= max) {
                charCounter.classList.add('limit');
            } else if (length >= max * 0.8) {
                charCounter.classList.add('warning');
            }

            // Limiter a 500 caracteres
            if (length > max) {
                textarea.value = textarea.value.substring(0, max);
                charCounter.textContent = `${max}/${max}`;
            }
        });
    }

    // Soumission du formulaire
    form?.addEventListener('submit', handleAvisSubmit);
}

function closeAvisModal() {
    const modal = document.getElementById('avisModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    resetAvisForm();
}

function resetAvisForm() {
    document.getElementById('avisForm')?.reset();
    avisState.currentRating = 0;
    updateStarRating(0);
    document.getElementById('charCounter').textContent = '0/500';
    document.getElementById('charCounter').classList.remove('warning', 'limit');
}

function setupStarRating() {
    const container = document.getElementById('starRating');
    if (!container) return;

    // Creer les boutons etoiles
    container.innerHTML = '';
    for (let i = 1; i <= 5; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'star-btn';
        btn.dataset.rating = i;
        btn.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>`;

        btn.addEventListener('click', () => {
            avisState.currentRating = i;
            updateStarRating(i);
        });

        btn.addEventListener('mouseenter', () => {
            highlightStars(i);
        });

        btn.addEventListener('mouseleave', () => {
            updateStarRating(avisState.currentRating);
        });

        container.appendChild(btn);
    }
}

function updateStarRating(rating) {
    const stars = document.querySelectorAll('#starRating .star-btn');
    stars.forEach((star, index) => {
        star.classList.toggle('active', index < rating);
        star.classList.remove('hover');
    });
}

function highlightStars(rating) {
    const stars = document.querySelectorAll('#starRating .star-btn');
    stars.forEach((star, index) => {
        star.classList.toggle('hover', index < rating);
    });
}

async function handleAvisSubmit(e) {
    e.preventDefault();

    const nom = document.getElementById('avisNom').value.trim();
    const email = document.getElementById('avisEmail').value.trim();
    const commentaire = document.getElementById('avisCommentaire').value.trim();
    const note = avisState.currentRating;

    // Validation
    if (!nom) {
        showToast('Veuillez entrer votre nom', 'error');
        return;
    }
    if (!email || !email.includes('@')) {
        showToast('Veuillez entrer un email valide', 'error');
        return;
    }
    if (note === 0) {
        showToast('Veuillez selectionner une note', 'error');
        return;
    }
    if (!commentaire) {
        showToast('Veuillez ecrire un commentaire', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/avis`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nom, email, note, commentaire })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Erreur lors de la soumission');
        }

        showToast('Merci pour votre avis !', 'success');
        closeAvisModal();
        loadAvis(); // Recharger les avis

    } catch (error) {
        showToast(error.message, 'error');
    }
}

function setupAvisDetailModal() {
    const modal = document.getElementById('avisDetailModal');
    const closeBtn = document.getElementById('closeAvisDetailModal');

    closeBtn?.addEventListener('click', closeAvisDetailModal);
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeAvisDetailModal();
    });
}


// =============================================================================
// 10. MODALES
// =============================================================================

function setupModals() {
    const loginModal = elements.loginModal;
    const registerModal = elements.registerModal;
    
    // Boutons d'ouverture
    document.getElementById('loginBtn')?.addEventListener('click', () => {
        if (state.isLoggedIn) {
            window.location.href = '/profile/';
        } else {
            openModal('login');
        }
    });
    
    document.getElementById('loginMobileBtn')?.addEventListener('click', () => {
        if (state.isLoggedIn) {
            window.location.href = '/profile/';
        } else {
            if (state.isMenuOpen) toggleMobileMenu();
            openModal('login');
        }
    });
    
    // Fermeture
    document.getElementById('closeLoginModal')?.addEventListener('click', () => closeModal('login'));
    document.getElementById('closeRegisterModal')?.addEventListener('click', () => closeModal('register'));
    
    // Switch entre modales
    document.getElementById('showRegister')?.addEventListener('click', () => {
        closeModal('login');
        setTimeout(() => openModal('register'), 200);
    });
    
    document.getElementById('showLogin')?.addEventListener('click', () => {
        closeModal('register');
        setTimeout(() => openModal('login'), 200);
    });
    
    // Fermer au clic sur l'overlay
    [loginModal, registerModal].forEach(modal => {
        modal?.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal === loginModal ? 'login' : 'register');
            }
        });
    });
    
    // Fermer avec Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.currentModal) {
            closeModal(state.currentModal);
        }
    });
}

function openModal(type) {
    const modal = type === 'login' ? elements.loginModal : elements.registerModal;
    modal?.classList.add('active');
    state.currentModal = type;
    document.body.style.overflow = 'hidden';
}

function closeModal(type) {
    const modal = type === 'login' ? elements.loginModal : elements.registerModal;
    modal?.classList.remove('active');
    state.currentModal = null;
    document.body.style.overflow = '';
    
    // Reset les erreurs
    const errorEl = document.getElementById(type === 'login' ? 'loginError' : 'registerError');
    if (errorEl) {
        errorEl.classList.add('hidden');
        errorEl.textContent = '';
    }
}


// =============================================================================
// 10. AUTHENTIFICATION
// =============================================================================

function setupAuth() {
    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
    document.getElementById('registerForm')?.addEventListener('submit', handleRegister);
    
    // Vérifier l'état de connexion au chargement
    checkAuthStatus();
}

async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const email = form.email.value.trim();
    const password = form.password.value;
    const errorEl = document.getElementById('loginError');
    
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Erreur de connexion');
        }
        
        state.isLoggedIn = true;
        state.user = data.user;
        closeModal('login');
        showToast('Connexion réussie !', 'success');
        updateAuthUI(data.user);
        
    } catch (error) {
        errorEl.textContent = error.message;
        errorEl.classList.remove('hidden');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const form = e.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const errorEl = document.getElementById('registerError');
    
    if (password.length < 6) {
        errorEl.textContent = 'Le mot de passe doit contenir au moins 6 caractères';
        errorEl.classList.remove('hidden');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Erreur d\'inscription');
        }
        
        state.isLoggedIn = true;
        state.user = data.user;
        closeModal('register');
        showToast('Compte créé avec succès !', 'success');
        updateAuthUI(data.user);
        
    } catch (error) {
        errorEl.textContent = error.message;
        errorEl.classList.remove('hidden');
    }
}

async function checkAuthStatus() {
    try {
        const response = await fetch(`${API_BASE}/auth/me`);
        
        if (response.ok) {
            const data = await response.json();
            state.isLoggedIn = true;
            state.user = data.user;
            updateAuthUI(data.user);
        } else {
            state.isLoggedIn = false;
            state.user = null;
            updateAuthUI(null);
        }
    } catch (error) {
        state.isLoggedIn = false;
        state.user = null;
        updateAuthUI(null);
    }
}

function updateAuthUI(user) {
    const loginBtn = document.getElementById('loginBtn');
    const userMenu = document.getElementById('userMenu');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const loginMobileBtn = document.getElementById('loginMobileBtn');
    const logoutMobileBtn = document.getElementById('logoutMobileBtn');

    if (user) {
        const firstName = user.name.split(' ')[0];
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

        // Cacher le bouton login, afficher le menu utilisateur
        if (loginBtn) loginBtn.classList.add('hidden');
        if (userMenu) {
            userMenu.classList.remove('hidden');
            if (userAvatar) userAvatar.textContent = initials;
            if (userName) userName.textContent = firstName;
        }

        // Mobile: cacher connexion, afficher deconnexion
        if (loginMobileBtn) loginMobileBtn.classList.add('hidden');
        if (logoutMobileBtn) logoutMobileBtn.classList.remove('hidden');
    } else {
        // Afficher le bouton login, cacher le menu utilisateur
        if (loginBtn) loginBtn.classList.remove('hidden');
        if (userMenu) userMenu.classList.add('hidden');

        // Mobile: afficher connexion, cacher deconnexion
        if (loginMobileBtn) loginMobileBtn.classList.remove('hidden');
        if (logoutMobileBtn) logoutMobileBtn.classList.add('hidden');
    }
}

function setupUserMenu() {
    const userBtn = document.getElementById('userBtn');
    const userMenu = document.getElementById('userMenu');
    const logoutBtn = document.getElementById('logoutBtn');
    const logoutMobileBtn = document.getElementById('logoutMobileBtn');

    // Toggle dropdown au clic
    userBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        userMenu?.classList.toggle('open');
    });

    // Fermer au clic ailleurs
    document.addEventListener('click', (e) => {
        if (userMenu && !userMenu.contains(e.target)) {
            userMenu.classList.remove('open');
        }
    });

    // Deconnexion
    const handleLogout = async () => {
        try {
            await fetch(`${API_BASE}/auth/logout`, { method: 'POST' });
        } catch (error) {
            console.error('Erreur logout:', error);
        }

        state.isLoggedIn = false;
        state.user = null;
        updateAuthUI(null);

        if (state.isMenuOpen) toggleMobileMenu();

        showToast('Deconnexion reussie', 'success');
    };

    logoutBtn?.addEventListener('click', handleLogout);
    logoutMobileBtn?.addEventListener('click', handleLogout);
}


// =============================================================================
// 11. GESTION DES LIENS DEVIS
// =============================================================================

function setupDevisLinks() {
    const devisIds = ['devisNavLink', 'devisMobileLink', 'devisHeroBtn', 'devisContactBtn',
                      'devisAboutBtn', 'devisTarifBtn', 'devisQualitesBtn'];

    const handleDevisClick = (e) => {
        e.preventDefault();
        if (state.isMenuOpen) toggleMobileMenu();
        openDevisModal();
    };

    devisIds.forEach(id => {
        document.getElementById(id)?.addEventListener('click', handleDevisClick);
    });

    document.querySelectorAll('.service-cta.devis-btn').forEach(btn => {
        btn.addEventListener('click', handleDevisClick);
    });
}

function openDevisModal() {
    const modal = document.getElementById('devisModal');
    if (!modal) return;

    // Pré-remplir si connecté
    if (state.isLoggedIn && state.user) {
        const parts = state.user.name.split(' ');
        document.getElementById('devisPrenom').value = parts[0] || '';
        document.getElementById('devisNomInput').value = parts.slice(1).join(' ') || '';
        document.getElementById('devisEmailInput').value = state.user.email || '';
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeDevisModal() {
    const modal = document.getElementById('devisModal');
    modal?.classList.remove('active');
    document.body.style.overflow = '';
    document.getElementById('devisQuickForm')?.reset();
}

function setupDevisModal() {
    document.getElementById('closeDevisModal')?.addEventListener('click', closeDevisModal);

    document.getElementById('devisModal')?.addEventListener('click', (e) => {
        if (e.target === document.getElementById('devisModal')) closeDevisModal();
    });

    document.getElementById('devisQuickForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('devisSubmitBtn');
        btn.disabled = true;
        btn.querySelector('span').textContent = 'Envoi en cours...';

        const payload = {
            prenom: document.getElementById('devisPrenom').value.trim(),
            nom: document.getElementById('devisNomInput').value.trim(),
            email: document.getElementById('devisEmailInput').value.trim(),
            telephone: document.getElementById('devisTel').value.trim(),
            type_projet: document.getElementById('devisTypeSelect').value,
            description: document.getElementById('devisDescription').value.trim()
        };

        try {
            const res = await fetch(`${API_BASE}/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();

            if (!res.ok) throw new Error(data.error || 'Erreur lors de l\'envoi');

            showToast('Demande envoyée ! Nous vous répondons sous 24h.', 'success');
            closeDevisModal();
        } catch (err) {
            showToast(err.message, 'error');
        } finally {
            btn.disabled = false;
            btn.querySelector('span').textContent = 'Envoyer ma demande';
        }
    });
}


// =============================================================================
// 12. UTILITAIRES
// =============================================================================

function showToast(message, type = '') {
    const container = elements.toastContainer;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Smooth scroll pour les ancres
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            // Ignorer les liens vides ou les liens devis
            if (targetId === '#' || this.classList.contains('devis-btn') || this.id?.includes('devis')) {
                return;
            }
            
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                
                // Fermer le menu mobile si ouvert
                if (state.isMenuOpen) {
                    toggleMobileMenu();
                }
                
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}


// =============================================================================
// 14. WEBGL MESH GRADIENT — Shader Hero (même palette que le template ravikatiyar)
// =============================================================================

function initMeshGradient() {
    const canvas = document.getElementById('shaderCanvas');
    if (!canvas) return;

    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener('resize', resize);
    resize();

    const vsSource = `
        attribute vec2 aPos;
        void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
    `;

    // Palette : black #000, saddle brown #8B4513, dark brown #3E2723, medium brown #5D4037
    // + version wireframe avec opacité réduite (simulée via la grille CSS)
    const fsSource = `
        precision mediump float;
        uniform float uT;
        uniform vec2 uRes;

        float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(
                mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
                f.y);
        }
        float fbm(vec2 p) {
            float v = 0.0, a = 0.5;
            vec2 shift = vec2(100.0);
            for (int i = 0; i < 5; i++) {
                v += a * noise(p);
                p = p * 2.1 + shift;
                a *= 0.5;
            }
            return v;
        }
        void main() {
            vec2 uv = gl_FragCoord.xy / uRes;
            float t = uT * 0.2;

            vec2 q = vec2(
                fbm(uv + t * 0.1),
                fbm(uv + vec2(5.2, 1.3) + t * 0.1)
            );
            vec2 r = vec2(
                fbm(uv + 4.0 * q + vec2(1.7, 9.2) + 0.15 * t),
                fbm(uv + 4.0 * q + vec2(8.3, 2.8) + 0.126 * t)
            );
            float f = fbm(uv + r);

            vec3 c1 = vec3(0.0,   0.0,   0.0  ); // #000000 black
            vec3 c2 = vec3(0.545, 0.271, 0.075); // #8B4513 saddle brown
            vec3 c3 = vec3(0.243, 0.153, 0.137); // #3E2723 dark brown
            vec3 c4 = vec3(0.365, 0.251, 0.216); // #5D4037 medium brown
            vec3 cw = vec3(1.0,   1.0,   1.0  ); // white accent (très discret)

            vec3 col = mix(c1, c2, clamp(f * f * 4.0, 0.0, 1.0));
            col = mix(col, c3, clamp(length(q),        0.0, 1.0));
            col = mix(col, c4, clamp(r.x * r.x,        0.0, 1.0));
            col += clamp(f * f * f * 0.5, 0.0, 1.0) * cw * 0.25;

            gl_FragColor = vec4(col, 1.0);
        }
    `;

    function makeShader(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            console.warn('[Shader]', gl.getShaderInfoLog(s));
            return null;
        }
        return s;
    }

    const vs = makeShader(gl.VERTEX_SHADER, vsSource);
    const fs = makeShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tLoc = gl.getUniformLocation(prog, 'uT');
    const rLoc = gl.getUniformLocation(prog, 'uRes');
    const t0   = performance.now();

    (function frame() {
        gl.uniform1f(tLoc, (performance.now() - t0) / 1000);
        gl.uniform2f(rLoc, canvas.width, canvas.height);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        requestAnimationFrame(frame);
    })();
}


// =============================================================================
// 13. INITIALISATION (mis à jour)
// =============================================================================

function init() {
    elements = {
        header:        document.getElementById('header'),
        mobileMenuBtn: document.getElementById('mobileMenuBtn'),
        mobileMenu:    document.getElementById('mobileMenu'),
        loginModal:    document.getElementById('loginModal'),
        registerModal: document.getElementById('registerModal'),
        toastContainer: document.getElementById('toastContainer')
    };

    // Shader WebGL (en premier pour démarrer le rendu immédiatement)
    initMeshGradient();

    setupCustomCursor();
    setupHeader();
    setupScrollAnimations();
    setupMobileMenu();
    setupFAQ();
    setupModals();
    setupAuth();
    setupUserMenu();
    setupDevisLinks();
    setupDevisModal();
    setupSmoothScroll();

    setupStarRating();
    setupAvisForm();
    setupAvisDetailModal();
    loadAvis();

    // Révéler les éléments hero après 100ms (délai staggeré via CSS)
    setTimeout(() => {
        document.querySelectorAll('.shader-hero-content [data-scroll]').forEach(el => {
            el.classList.add('visible');
        });
    }, 150);

    // Ouvrir la modale login si redirigé
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('auth') === 'login') {
        history.replaceState({}, '', '/');
        setTimeout(() => openModal('login'), 300);
    }
}

// Démarrer quand le DOM est prêt
document.addEventListener('DOMContentLoaded', init);
