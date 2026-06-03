import './style.css';
import { gsap } from 'gsap';
import { initThreeScene } from './three-scene.js';

// Initialize the 3D canvas scene
let sceneInstance = null;
try {
  sceneInstance = initThreeScene();
} catch (err) {
  console.error("Failed to initialize Three.js 3D Scene:", err);
}

// 1. Page Loading System
window.addEventListener('load', () => {
  const loader = document.getElementById('loader');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => {
        loader.style.display = 'none';
        
        // Trigger entrance animations for Hero Section immediately
        const heroContent = document.querySelector('#home .hero-content');
        if (heroContent) {
          gsap.to(heroContent, {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: 'power3.out'
          });
        }
      }, 600);
    }, 2500); // Matches progress bar timing
  }
});

// 2. Interactive Scroll Reveal System (IntersectionObserver + GSAP)
const sections = document.querySelectorAll('section');
const observerOptions = {
  root: null,
  rootMargin: '0px',
  threshold: 0.15
};

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const section = entry.target;
      const sectionId = section.getAttribute('id');
      
      // Select elements inside this section that need revealing
      const revealItems = section.querySelectorAll(
        '.glass-panel, .projects-grid, .contact-container'
      );

      if (revealItems.length > 0 && sectionId !== 'home') {
        gsap.to(revealItems, {
          y: 0,
          opacity: 1,
          duration: 1.0,
          stagger: 0.18,
          ease: 'power3.out'
        });
      }
    }
  });
}, observerOptions);

sections.forEach((section) => {
  const sectionId = section.getAttribute('id');
  
  // Set initial hidden state for sub-elements (except Home, which is handled on load)
  if (sectionId !== 'home') {
    const revealItems = section.querySelectorAll(
      '.glass-panel, .projects-grid, .contact-container'
    );
    gsap.set(revealItems, { y: 60, opacity: 0 });
    sectionObserver.observe(section);
  } else {
    // Set initial hidden state for home
    const heroContent = section.querySelector('.hero-content');
    if (heroContent) {
      gsap.set(heroContent, { y: 60, opacity: 0 });
    }
  }
});

// 3. Navigation Highlighting on Scroll
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let currentSection = 'home';
  const scrollPosition = window.pageYOffset || document.documentElement.scrollTop;

  sections.forEach((section) => {
    const sectionTop = section.offsetTop;
    // Highlight slightly before section enters the middle viewport
    if (scrollPosition >= sectionTop - 300) {
      currentSection = section.getAttribute('id');
    }
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === `#${currentSection}`) {
      link.style.color = 'var(--text-white)';
      link.classList.add('active');
    } else {
      link.style.color = 'var(--text-gray)';
      link.classList.remove('active');
    }
  });
});

// 4. Custom Cursor Trailing Effect
const cursor = document.getElementById('custom-cursor');
if (cursor) {
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  
  if (isTouchDevice) {
    cursor.style.display = 'none';
  } else {
    cursor.style.position = 'fixed';
    cursor.style.width = '24px';
    cursor.style.height = '24px';
    cursor.style.borderRadius = '50%';
    cursor.style.background = 'radial-gradient(circle, var(--color-cyan) 0%, transparent 75%)';
    cursor.style.pointerEvents = 'none';
    cursor.style.zIndex = '9998';
    cursor.style.transform = 'translate(-50%, -50%)';
    cursor.style.opacity = '0';
    cursor.style.boxShadow = '0 0 10px rgba(0, 229, 255, 0.4)';
    cursor.style.transition = 'transform 0.08s cubic-bezier(0.1, 0.8, 0.3, 1), opacity 0.3s ease';

    window.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
      cursor.style.opacity = '0.7';
    });

    window.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
    });

    // Make cursor expand slightly on hovering interactive links
    bindCursorInteractives();
  }
}

function bindCursorInteractives() {
  if (!cursor) return;
  const interactives = document.querySelectorAll('a, button, .project-card, input, textarea');
  interactives.forEach((el) => {
    // Prevent duplicate event handlers
    el.removeEventListener('mouseenter', onInteractiveEnter);
    el.removeEventListener('mouseleave', onInteractiveLeave);
    
    el.addEventListener('mouseenter', onInteractiveEnter);
    el.addEventListener('mouseleave', onInteractiveLeave);
  });
}

function onInteractiveEnter() {
  cursor.style.transform = 'translate(-50%, -50%) scale(1.6)';
  cursor.style.background = 'radial-gradient(circle, var(--color-pink) 0%, transparent 75%)';
  cursor.style.boxShadow = '0 0 12px rgba(255, 0, 127, 0.5)';
}

function onInteractiveLeave() {
  cursor.style.transform = 'translate(-50%, -50%) scale(1)';
  cursor.style.background = 'radial-gradient(circle, var(--color-cyan) 0%, transparent 75%)';
  cursor.style.boxShadow = '0 0 10px rgba(0, 229, 255, 0.4)';
}

// 5. 3D Card Hover Tilt Interaction
function bindCardTilt(card) {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const cardWidth = rect.width;
    const cardHeight = rect.height;
    const rotateY = ((x - cardWidth / 2) / (cardWidth / 2)) * 8;
    const rotateX = -((y - cardHeight / 2) / (cardHeight / 2)) * 8;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    card.style.borderColor = 'rgba(0, 229, 255, 0.3)';
    card.style.boxShadow = '0 12px 36px rgba(0, 229, 255, 0.12)';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    card.style.borderColor = 'var(--glass-border)';
    card.style.boxShadow = 'var(--glass-shadow)';
  });
}

// Bind tilt on initial static project cards
const projectCards = document.querySelectorAll('.project-card');
projectCards.forEach((card) => bindCardTilt(card));

// 6. Dynamic GitHub Repository Fetcher
async function loadGitHubProjects() {
  const container = document.querySelector('.projects-grid');
  if (!container) return;

  const username = 'snicker-hari';
  try {
    const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`);
    if (!response.ok) throw new Error('Network response error');
    
    const repos = await response.json();
    if (!repos || repos.length === 0) return;

    // Filter out forks so we show original projects first
    let displayRepos = repos.filter(repo => !repo.fork);
    if (displayRepos.length === 0) displayRepos = repos;

    // Limit to 4 key repos
    displayRepos = displayRepos.slice(0, 4);

    // Clear static fallback cards if repos exist
    container.innerHTML = '';

    displayRepos.forEach((repo, index) => {
      const card = document.createElement('div');
      card.className = 'project-card glass-panel';
      card.id = `project-${index + 1}`;
      
      // Select appropriate icon based on programming language
      const lang = repo.language ? repo.language.toLowerCase() : '';
      let icon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-box"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/></svg>';
      
      if (lang.includes('javascript') || lang.includes('js') || lang.includes('typescript') || lang.includes('ts')) {
        icon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-code-2"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>';
      } else if (lang.includes('python')) {
        icon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-terminal"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>';
      } else if (lang.includes('java')) {
        icon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-coffee"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="14" y1="2" y2="2"/></svg>';
      } else if (lang.includes('html') || lang.includes('css')) {
        icon = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-layout"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="9" x2="9" y1="21" y2="9"/></svg>';
      }

      card.innerHTML = `
        <div class="project-header">
          <div class="project-icon">
            ${icon}
          </div>
          <a href="${repo.html_url}" class="project-link" target="_blank" aria-label="View on GitHub">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="7" x2="17" y1="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>
          </a>
        </div>
        <div class="project-body">
          <h3>${repo.name.replace(/-/g, ' ').replace(/_/g, ' ')}</h3>
          <p>${repo.description || 'No description provided. Click the link above to view the codebase details directly on GitHub.'}</p>
          <div class="project-tags">
            <span>${repo.language || 'Code'}</span> • <span>★ ${repo.stargazers_count}</span> • <span>Updated ${new Date(repo.updated_at).toLocaleDateString()}</span>
          </div>
        </div>
      `;

      container.appendChild(card);
      bindCardTilt(card);
    });

    // Re-bind cursor trail scale actions to include the new dynamic elements
    bindCursorInteractives();
  } catch (error) {
    console.warn('GitHub API fetch bypassed, using default projects card layout:', error);
  }
}

// Boot the GitHub projects loader
loadGitHubProjects();

// 7. Form Submission Handler (Web3Forms Serverless Integration)
const contactForm = document.getElementById('portfolio-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = contactForm.querySelector('.form-btn');
    if (!submitBtn) return;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    const formData = new FormData(contactForm);
    // Paste your Web3Forms access key here. Get a free key instantly at https://web3forms.com
    formData.append('access_key', 'b144cfa2-4f2a-4eef-9069-3d72dcd47f23');
    formData.append('subject', 'New Inquiry from Portfolio');

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const result = await response.json();
      if (result.success) {
        alert('Thank you! Your message has been sent successfully.');
        contactForm.reset();
      } else {
        alert('Form submission failed. Please configure your access key.');
      }
    } catch (error) {
      console.error('Failed to submit form:', error);
      alert('Network error. Please try again later.');
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  });
}
