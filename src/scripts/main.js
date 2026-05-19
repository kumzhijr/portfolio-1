// ============================================
// MAIN CLIENT-SIDE JAVASCRIPT
// Handles: Dark mode, filters, modals, mobile nav
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initDarkMode();
  initFilterTabs();
  initProjectCards();
  initMobileNav();
  initContactForm();
});

// ============================================
// DARK MODE TOGGLE
// ============================================
function initDarkMode() {
  const toggle = document.getElementById('darkModeToggle');
  const html = document.documentElement;
  
  // Check localStorage for saved preference
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    html.classList.add('dark');
    updateToggleButton(true);
  }
  
  if (toggle) {
    toggle.addEventListener('click', () => {
      html.classList.toggle('dark');
      const isDark = html.classList.contains('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      updateToggleButton(isDark);
    });
  }
  
  function updateToggleButton(isDark) {
    if (toggle) {
      toggle.textContent = isDark ? '[LIGHT]' : '[DARK]';
    }
  }
}

// ============================================
// PROJECT FILTER TABS
// ============================================
function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.project-card');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update active state on tabs
      tabs.forEach(t => t.classList.remove('active'));
      tabs.forEach(t => t.setAttribute('aria-selected', 'false'));
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      
      const category = tab.dataset.category;
      
      // Filter cards
      cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

// ============================================
// PROJECT CARDS - MODAL/NAVIGATION
// ============================================
function initProjectCards() {
  const cards = document.querySelectorAll('.project-card');
  
  cards.forEach(card => {
    const handleClick = (e) => {
      e.preventDefault();
      const projectId = card.dataset.projectId;
      if (projectId) {
        window.location.href = `/work/${projectId}`;
      }
    };
    
    card.addEventListener('click', handleClick);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleClick(e);
      }
    });
  });
}

// ============================================
// MOBILE NAVIGATION TOGGLE
// ============================================
function initMobileNav() {
  const toggle = document.querySelector('.navbar-toggle');
  const menu = document.querySelector('.navbar-menu');
  
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', !expanded);
      menu.classList.toggle('open');
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !menu.contains(e.target)) {
        toggle.setAttribute('aria-expanded', 'false');
        menu.classList.remove('open');
      }
    });
  }
}

// ============================================
// CONTACT FORM HANDLING
// ============================================
function initContactForm() {
  const form = document.getElementById('contactForm');
  
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      
      // Basic validation
      if (!data.name || !data.email || !data.message) {
        alert('Please fill in all fields.');
        return;
      }
      
      // Show success message (in production, this would send to a service)
      alert(`Thank you, ${data.name}! Your message has been received. We'll get back to you soon.`);
      form.reset();
    });
  }
}

// ============================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  });
});
