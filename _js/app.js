let pageLoaded = false;
let animationComplete = false;
let isStuckLoading = false;
let stuckAnimationInterval = null;
let preloaderFading = false;

// Strings in the page's language, set by the layout from _data/i18n.yml
function i18n(key, fallback) {
  return (window.SITE_I18N && window.SITE_I18N[key]) || fallback;
}

// After the preloader, open at the section named in the address (#research...),
// e.g. when arriving from the language switcher
function scrollToHashSection() {
  const id = window.location.hash.substring(1);
  const section = id ? document.getElementById(id) : null;
  if (section && section.tagName === 'SECTION') {
    window.scrollTo({ top: section.offsetTop - 100, behavior: 'instant' });
  }
}

// Wait for DOM to be ready before starting animation
function initializePreloader() {
  startGraphAnimation();
  
  // Fallback: if loading takes too long, start alternating animation
  setTimeout(function() {
    if (!pageLoaded) {
      isStuckLoading = true;
      startStuckLoadingAnimation();
    }
  }, 300); // Start alternating after 0.3 seconds
}

// Try multiple ways to ensure initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializePreloader);
} else {
  // DOM is already ready
  initializePreloader();
}

// Also try with a small delay as backup
setTimeout(function() {
  if (!animationComplete && !isStuckLoading) {
    initializePreloader();
  }
}, 50);

// Listen for page load
window.addEventListener('load', function() {
  pageLoaded = true;
  checkReadyToHide();
});

// Also start animation after a short delay as fallback
setTimeout(function() {
  if (!pageLoaded) {
    startGraphAnimation();
  }
}, 100);

$(document).ready(function() {
  $(window).on('beforeunload', function() {
    window.scrollTo(0, 0);
  });

  /* particlesJS.load(@dom-id, @path-json, @callback (optional)); */
  particlesJS.load('landing', (window.SITE_BASEURL || '') + '/assets/particles.json', function() {});

  // Typing Text
  var element = document.getElementById('txt-rotate');
  var toRotate = element.getAttribute('data-rotate');
  var period = element.getAttribute('data-period');
  setTimeout(function() {
    var messages = JSON.parse(toRotate);
    // If there's only one message, don't animate the typing
    if (messages.length === 1) {
      element.innerHTML = '<span class="wrap">' + messages[0] + '</span>';
    } else {
      new TxtRotate(element, messages, period);
    }
  }, 1500);

  // INJECT CSS
  var css = document.createElement('style');
  css.type = 'text/css';
  css.innerHTML = '#txt-rotate > .wrap { border-right: 0.08em solid #666 }';
  document.body.appendChild(css);

  // Initialize AOS
  AOS.init({
    disable: 'mobile',
    offset: 200,
    duration: 600,
    easing: 'ease-in-sine',
    delay: 100,
    once: true
  });

  // Initialize Floating Navigation
  initFloatingNav();
  
  // Initialize Research Year Filtering
  initResearchFiltering();
  
  // Initialize Blogs Year Filtering
  initBlogsFiltering();
  
  // Initialize Bug Report Modal
  initBugReportModal();

  // Initialize Language Switcher
  initLanguageSwitch();
});

/* FUNCTIONS */
/* Graph-based Preloader */

function checkReadyToHide() {
  if (pageLoaded && animationComplete) {
    // Stop stuck loading animation if it's running
    if (stuckAnimationInterval) {
      clearInterval(stuckAnimationInterval);
      stuckAnimationInterval = null;
    }
    fadeOutPreloader(document.getElementById('preloader'), 69);
  }
}

function startStuckLoadingAnimation() {
  // Get all nodes
  const allNodes = document.querySelectorAll('.node');
  let isCurrentState = true; // true = all blue, false = all white
  
    stuckAnimationInterval = setInterval(() => {
    if (pageLoaded) {
      clearInterval(stuckAnimationInterval);
      return;
    }
    
    allNodes.forEach(node => {
      if (isCurrentState) {
        // Switch to white (previous state)
        node.classList.remove('active');
        node.style.animation = 'nodeDeactivation 0.3s ease';
      } else {
        // Switch to blue (current state)
        node.classList.add('active');
        node.style.animation = 'nodeActivation 0.3s ease';
      }
    });
    
    isCurrentState = !isCurrentState;
  }, 600); // Faster alternating: every 0.6 seconds
}

function startGraphAnimation() {
  const waves = [
    [document.getElementById('node-1')], // Wave 0: Initial node
    [document.getElementById('node-2'), document.getElementById('node-7')], // Wave 1: Neighbors of node-1
    [document.getElementById('node-3'), document.getElementById('node-5'), document.getElementById('node-8')], // Wave 2
    [document.getElementById('node-4'), document.getElementById('node-6'), document.getElementById('node-9')] // Wave 3
  ];
  
  // Check if nodes exist
  const allNodesExist = waves.flat().every(node => node !== null);
  if (!allNodesExist) {
    console.warn('Some graph nodes not found, retrying...');
    setTimeout(startGraphAnimation, 100);
    return;
  }
  
  let currentWave = 0;
  
  function activateWave() {
    if (currentWave < waves.length) {
      waves[currentWave].forEach((node, index) => {
        if (node) {
          setTimeout(() => {
            node.classList.add('active');
            // Add pulsing animation
            node.style.animation = 'nodeActivation 0.6s ease';
          }, index * 50); // Very fast stagger: 50ms
        }
      });
      
      currentWave++;
      
      // Move to next wave
      if (currentWave < waves.length) {
        setTimeout(activateWave, 200); // Very fast waves: 200ms
      } else {
        // Animation complete
        animationComplete = true;
        
        // If page is already loaded, hide immediately
        if (pageLoaded) {
          setTimeout(() => {
            fadeOutPreloader(document.getElementById('preloader'), 69);
          }, 100); // Very short pause to show completed state
        } else {
          // Page still loading, wait for it
          checkReadyToHide();
        }
      }
    }
  }
  
  // Start the animation
  activateWave();
}

function fadeOutPreloader(element, duration) {
  // The load event and the (possibly duplicated) graph animations can each call
  // this. Only the first call fades out; later ones (or a removed element) are
  // ignored, so no stray interval keeps calling .remove() on a missing node.
  if (preloaderFading || !element) {
    return;
  }
  preloaderFading = true;

  let opacity = 1;

  const interval = setInterval(function() {
    if (opacity <= 0) {
      clearInterval(interval);

      element.style.zIndex = 0;
      element.style.opacity = 0;
      element.style.filter = 'alpha(opacity = 0)';

      // Allow horizontal scroll
      document.documentElement.style.overflowY = 'auto';

      // Remove preloader div
      element.remove();

      scrollToHashSection();
    } else {
      opacity -= 0.1;
      element.style.opacity = opacity;
      element.style.filter = 'alpha(opacity = ' + opacity * 100 + ')';
    }
  }, duration);
}

/* Typing Text */

var TxtRotate = function(el, toRotate, period) {
  this.toRotate = toRotate;
  this.el = el;
  this.loopNum = 0;
  this.period = parseInt(period, 10) || 2000;
  this.txt = '';
  this.tick();
  this.isDeleting = false;
};

TxtRotate.prototype.tick = function() {
  var i = this.loopNum % this.toRotate.length;
  var fullTxt = this.toRotate[i];

  if (this.isDeleting) {
    this.txt = fullTxt.substring(0, this.txt.length - 1);
  } else {
    this.txt = fullTxt.substring(0, this.txt.length + 1);
  }
  this.el.innerHTML = '<span class="wrap">' + this.txt + '</span>';

  var that = this;
  var delta = 200 - Math.random() * 100;

  if (this.isDeleting) {
    delta /= 5;
  }

  if (!this.isDeleting && this.txt === fullTxt) {
    delta = this.period;
    this.isDeleting = true;
  } else if (this.isDeleting && this.txt === '') {
    this.isDeleting = false;
    this.loopNum++;
    delta = 500;
  }

  setTimeout(function() {
    that.tick();
  }, delta);
};

/* Word Cloud */

function randomizeOrder() {
  var parent = document.getElementById('skills');
  
  // Get only the skill divs (not the input/label elements)
  var skillDivs = parent.querySelectorAll('div[skill-type]');
  var skillsArray = Array.from(skillDivs);
  
  // Remove all skill divs from parent
  skillsArray.forEach(div => div.remove());
  
  // Randomize the array
  for (let i = skillsArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [skillsArray[i], skillsArray[j]] = [skillsArray[j], skillsArray[i]];
  }
  
  // Add them back to the parent (after the inputs and labels)
  skillsArray.forEach(div => parent.appendChild(div));
}

/* Floating Navigation */

// Section picked in the nav. It stays highlighted until the visitor scrolls
// themselves, even when the page is too short to bring it to the top (Blogs).
let navClickTarget = null;

function initFloatingNav() {
  // Smooth scrolling for navigation links and logo
  const allNavLinks = document.querySelectorAll('.nav-link, .logo-link');

  allNavLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();

      const targetId = this.getAttribute('href').substring(1);
      const targetSection = document.getElementById(targetId);

      if (targetSection) {
        const offsetTop = targetSection.offsetTop - 100; // Account for fixed nav

        navClickTarget = targetId;
        setActiveNavLink(targetId);

        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });

  // Scrolling by hand hands the highlight back to the scroll position
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(eventType => {
    window.addEventListener(eventType, () => {
      navClickTarget = null;
    }, { passive: true });
  });

  // Initialize navigation arrows
  initNavArrows();
  
  // Update active link on scroll
  window.addEventListener('scroll', updateActiveNavLink);
}

function initNavArrows() {
  const navMenu = document.querySelector('.nav-menu');
  const leftArrow = document.getElementById('nav-arrow-left');
  const rightArrow = document.getElementById('nav-arrow-right');
  
  if (!navMenu || !leftArrow || !rightArrow) return;
  
  function updateArrowVisibility() {
    const scrollLeft = navMenu.scrollLeft;
    const scrollWidth = navMenu.scrollWidth;
    const clientWidth = navMenu.clientWidth;
    const maxScrollLeft = scrollWidth - clientWidth;
    
    // Show/hide left arrow
    if (scrollLeft > 5) {
      leftArrow.classList.add('show');
    } else {
      leftArrow.classList.remove('show');
    }
    
    // Show/hide right arrow
    if (scrollLeft < maxScrollLeft - 5) {
      rightArrow.classList.add('show');
    } else {
      rightArrow.classList.remove('show');
    }
  }
  
  function scrollNav(direction) {
    const scrollAmount = 120; // Amount to scroll per click
    const currentScroll = navMenu.scrollLeft;
    const targetScroll = direction === 'left' 
      ? currentScroll - scrollAmount 
      : currentScroll + scrollAmount;
    
    navMenu.scrollTo({
      left: targetScroll,
      behavior: 'smooth'
    });
  }
  
  // Arrow click handlers
  leftArrow.addEventListener('click', () => scrollNav('left'));
  rightArrow.addEventListener('click', () => scrollNav('right'));
  
  // Update arrow visibility on scroll
  navMenu.addEventListener('scroll', updateArrowVisibility);
  
  // Update arrow visibility on window resize
  window.addEventListener('resize', () => {
    setTimeout(updateArrowVisibility, 100);
  });
  
  // Initial check
  setTimeout(updateArrowVisibility, 100);
}

function setActiveNavLink(sectionId) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + sectionId);
  });
}

function updateActiveNavLink() {
  if (navClickTarget) {
    setActiveNavLink(navClickTarget);
    return;
  }

  const sections =['landing', 'about', 'timeline', 'research', 'opensource', 'skills', 'blogs', 'contact'];
  const scrollPos = window.scrollY + 150;
  const windowHeight = window.innerHeight;
  const documentHeight = document.documentElement.scrollHeight;
  
  let currentSection = 'landing';
  
  // Special case: if we're at the bottom of the page, highlight contact
  if (window.scrollY + windowHeight >= documentHeight - 50) {
    currentSection = 'contact';
  } else {
    // Normal section detection
    sections.forEach(sectionId => {
      const section = document.getElementById(sectionId);
      if (section) {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        // Check if the scroll position is within this section
        if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
          currentSection = sectionId;
        }
      }
    });
  }
  
  setActiveNavLink(currentSection);
}

/* Language Switcher */

function initLanguageSwitch() {
  const switcher = document.querySelector('.lang-switch details');
  if (!switcher) return;

  // Close the menu on a click anywhere else, or with Escape
  document.addEventListener('click', function(e) {
    if (switcher.open && !switcher.contains(e.target)) {
      switcher.open = false;
    }
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && switcher.open) {
      switcher.open = false;
    }
  });

  // Remember the choice: the English home page then opens this language instead
  // of guessing from the browser. Also keep the visitor's place: open the other
  // language at the current section.
  switcher.querySelectorAll('.lang-menu a').forEach(link => {
    link.addEventListener('click', function() {
      try {
        localStorage.setItem('site-lang', this.getAttribute('data-lang'));
      } catch (e) {
        // Storage can be unavailable (private browsing); the switch still works
      }
      const active = document.querySelector('.nav-link.active');
      const hash = active ? active.getAttribute('href') : '';
      this.href = this.href.split('#')[0] + hash;
    });
  });
}

/* Research Filtering (year and venue, combined) */

function initResearchFiltering() {
  const yearButtons = document.querySelectorAll('.research-filters .filter-btn[data-year]');
  const venueButtons = document.querySelectorAll('.research-filters .filter-btn[data-venue]');
  const researchItems = document.querySelectorAll('.research-item');
  const noMatch = document.querySelector('.research-no-match');

  if ((yearButtons.length === 0 && venueButtons.length === 0) || researchItems.length === 0) {
    return; // No research filtering needed
  }

  const selected = { year: 'all', venue: 'all' };

  function applyFilters() {
    let shown = 0;
    researchItems.forEach(item => {
      const yearOk = selected.year === 'all' || item.getAttribute('data-year') === selected.year;
      const venueOk = selected.venue === 'all' || item.getAttribute('data-venue') === selected.venue;

      if (yearOk && venueOk) {
        shown++;
        item.style.display = ''; // back to the card's own CSS display
        item.classList.remove('hidden');
        // Re-trigger AOS animation
        if (item.getAttribute('data-aos')) {
          item.classList.add('aos-animate');
        }
      } else {
        item.style.display = 'none';
        item.classList.add('hidden');
      }
    });
    if (noMatch) {
      noMatch.style.display = shown === 0 ? '' : 'none';
    }
  }

  function bindGroup(buttons, key) {
    buttons.forEach(button => {
      button.addEventListener('click', function() {
        buttons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        selected[key] = this.getAttribute('data-' + key);
        applyFilters();
      });
    });
  }

  bindGroup(yearButtons, 'year');
  bindGroup(venueButtons, 'venue');

  // Default year comes from research_default_year in _config.yml ("all" or a year);
  // fall back to the latest year when it is not set
  const yearFilters = document.querySelector('.research-filters[data-default-year]');
  let defaultYear = yearFilters && yearFilters.getAttribute('data-default-year');
  if (!defaultYear) {
    const years = Array.from(yearButtons).filter(btn => btn.getAttribute('data-year') !== 'all');
    defaultYear = Math.max(...years.map(btn => parseInt(btn.getAttribute('data-year')) || 0));
  }

  const defaultButton = Array.from(yearButtons).find(btn => btn.getAttribute('data-year') === String(defaultYear));

  if (defaultButton) {
    defaultButton.click();
  } else {
    applyFilters();
  }
}

/* Research Description Toggle */

function toggleDescription(button) {
  const wrapper = button.closest('.project-desc-wrapper');
  const preview = wrapper.querySelector('.desc-preview');
  const full = wrapper.querySelector('.desc-full');
  
  // Each part has its own button ("See more" in the preview, "See less" in the
  // full text), so the labels never need to change.
  if (full.style.display === 'none') {
    // Show full description
    preview.style.display = 'none';
    full.style.display = 'inline';
  } else {
    // Show preview
    preview.style.display = 'inline';
    full.style.display = 'none';
  }
}

/* Blogs Category Filtering */

function initBlogsFiltering() {
  const categoryFilterButtons = document.querySelectorAll('.blogs-filters.category-filters .filter-btn');
  const blogItems = document.querySelectorAll('.blog-item');
  
  if (categoryFilterButtons.length === 0 || blogItems.length === 0) {
    return; // No blogs filtering needed
  }
  
  // Category filter event listeners
  categoryFilterButtons.forEach(button => {
    button.addEventListener('click', function() {
      const selectedCategory = this.getAttribute('data-category');
      
      // Update active button
      categoryFilterButtons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');
      
      // Filter blog items
      blogItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        
        if (selectedCategory === 'all' || itemCategory === selectedCategory) {
          item.style.display = ''; // back to the card's own CSS display
          item.classList.remove('hidden');
          // Re-trigger AOS animation
          if (item.getAttribute('data-aos')) {
            item.classList.add('aos-animate');
          }
        } else {
          item.style.display = 'none';
          item.classList.add('hidden');
        }
      });
    });
  });
  
  // Set default to "All Categories"
  const defaultCategoryButton = document.querySelector('.blogs-filters.category-filters [data-category="all"]');
  
  if (defaultCategoryButton) {
    defaultCategoryButton.click();
  }
}

/* Bug Report Modal */

function initBugReportModal() {
  const bugReportBtn = document.getElementById('bug-report-btn');
  const bugModal = document.getElementById('bug-report-modal');
  const bugModalClose = document.getElementById('bug-modal-close');
  const bugForm = document.getElementById('bug-report-form');

  if (!bugReportBtn || !bugModal || !bugModalClose) {
    return; // Elements don't exist
  }

  let originalBodyOverflow = '';
  let formSubmissionInProgress = false;

  // The form as served, in the page's language; used to reset the modal
  const servedFormContainer = document.querySelector('.bug-form-container');
  const originalFormHTML = servedFormContainer ? servedFormContainer.innerHTML : '';

  // Open modal
  bugReportBtn.addEventListener('click', function() {
    // Store the original overflow value
    originalBodyOverflow = document.body.style.overflow || '';
    
    // Show modal and prevent background scrolling
    bugModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Create iframe after modal is visible
    setTimeout(function() {
      createHiddenIframe();
    }, 10);
  });

  // Handle form submission
  if (bugForm) {
    bugForm.addEventListener('submit', function(e) {
      formSubmissionInProgress = true;
      
      // Show loading state after a brief delay to allow form submission
      setTimeout(function() {
        showLoadingMessage();
      }, 200);
      
      // Fallback timeout in case iframe doesn't load
      setTimeout(function() {
        if (formSubmissionInProgress) {
          formSubmissionInProgress = false;
          handleFormSubmit();
        }
      }, 8000); // 8 second fallback
    });
  }

  function createHiddenIframe() {
    // Remove any existing iframe
    const existingIframe = document.querySelector('iframe[name="hidden_iframe"]');
    if (existingIframe) {
      existingIframe.remove();
    }
    
    // Create new iframe
    const iframe = document.createElement('iframe');
    iframe.name = 'hidden_iframe';
    iframe.style.display = 'none';
    iframe.onload = function() {
      // Only trigger success if form submission is in progress
      if (formSubmissionInProgress) {
        formSubmissionInProgress = false;
        setTimeout(handleFormSubmit, 300);
      }
    };
    
    // Add iframe to body
    document.body.appendChild(iframe);
  }

  function showLoadingMessage() {
    const formContainer = document.querySelector('.bug-form-container');
    if (formContainer) {
      // Remove any existing loading overlay first
      const existingOverlay = document.getElementById('loading-overlay');
      if (existingOverlay) {
        existingOverlay.remove();
      }
      
      // Create loading overlay instead of replacing form
      const loadingOverlay = document.createElement('div');
      loadingOverlay.id = 'loading-overlay';
      loadingOverlay.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.95);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        border-radius: 20px;
      `;
      loadingOverlay.innerHTML = `
        <div style="font-size: 48px; margin-bottom: 20px;">🫡</div>
        <h3 style="margin-bottom: 16px; color: #333;">${i18n('bug_submitting_title', 'Submitting Bug Report...')}</h3>
        <p style="color: #666;">${i18n('bug_submitting_text', 'Please wait while I try to make google form works...')}</p>
      `;
      
      // Make sure the form container has relative positioning
      formContainer.style.position = 'relative';
      formContainer.appendChild(loadingOverlay);
    }
  }

  // Close modal function
  function closeModal() {
    bugModal.style.display = 'none';
    // Restore the original overflow value
    document.body.style.overflow = originalBodyOverflow;
    
    // Reset form submission flag
    formSubmissionInProgress = false;
    
    // Clean up loading overlay
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
      loadingOverlay.remove();
    }
    
    // Reset the modal content to show the form again
    resetModalContent();
    
    // Clean up any hidden iframes
    const hiddenIframe = document.querySelector('iframe[name="hidden_iframe"]');
    if (hiddenIframe) {
      hiddenIframe.remove();
    }
  }

  function resetModalContent() {
    const formContainer = document.querySelector('.bug-form-container');
    if (formContainer) {
      formContainer.innerHTML = originalFormHTML;
      
      // Re-attach form event listener
      const newForm = document.getElementById('bug-report-form');
      if (newForm) {
        newForm.addEventListener('submit', function(e) {
          formSubmissionInProgress = true;
          
          // Show loading state after a brief delay to allow form submission
          setTimeout(function() {
            showLoadingMessage();
          }, 200);
          
          // Fallback timeout in case iframe doesn't load
          setTimeout(function() {
            if (formSubmissionInProgress) {
              formSubmissionInProgress = false;
              handleFormSubmit();
            }
          }, 8000); // 8 second fallback
        });
      }
    }
  }

  // Make closeModal globally accessible for the iframe onload
  window.closeBugModal = closeModal;

  // Close modal events
  bugModalClose.addEventListener('click', closeModal);

  // Close modal when clicking outside
  bugModal.addEventListener('click', function(e) {
    if (e.target === bugModal) {
      closeModal();
    }
  });

  // Close modal with Escape key
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && bugModal.style.display === 'block') {
      closeModal();
    }
  });
}

// Global function to handle form submission success
function handleFormSubmit() {
  // Remove loading overlay first
  const loadingOverlay = document.getElementById('loading-overlay');
  if (loadingOverlay) {
    loadingOverlay.remove();
  }
  
  const formContainer = document.querySelector('.bug-form-container');
  if (formContainer) {
    formContainer.innerHTML = `
      <div style="text-align: center; padding: 40px;">
        <div style="font-size: 48px; margin-bottom: 20px;">👀</div>
        <h3 style="margin-bottom: 16px; color: #333;">${i18n('bug_submitted_title', 'Bug Report Submitted!')}</h3>
        <p style="margin-bottom: 20px; color: #666;">${i18n('bug_submitted_text', 'Thank you for your feedback! I promise to make an effort to fix it 🙂‍↕️.')}</p>
        <p style="color: #888; font-size: 14px;">${i18n('bug_closing_text', 'This modal will close automatically in 3 seconds.')}</p>
      </div>
    `;
    
    // Auto-close modal after 3 seconds
    setTimeout(function() {
      if (window.closeBugModal) {
        window.closeBugModal();
      }
    }, 3000);
  }
}

// Project Category Filtering
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('.project-filters .project-filter-btn');
  const projects = document.querySelectorAll('.project[data-category]');
  
  if (filterButtons.length === 0 || projects.length === 0) {
    return; // No filters or projects found
  }
  
  // Add click event listeners to filter buttons
  filterButtons.forEach(button => {
    button.addEventListener('click', function() {
      const category = this.getAttribute('data-category');
      
      // Update active state (only within project filters)
      filterButtons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');
      
      // Filter projects
      filterProjects(category);
    });
  });
  
  // Collect each category once, with its label in the page's language
  const categories = new Map();
  projects.forEach(project => {
    const category = project.getAttribute('data-category');
    if (category && category !== 'others' && !categories.has(category)) {
      const label = project.getAttribute('data-category-label') ||
        category.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
      categories.set(category, label);
    }
  });
  
  // Add category buttons dynamically (after "Others" button)
  const filtersContainer = document.querySelector('.project-filters');
  const othersButton = document.querySelector('.project-filters .project-filter-btn[data-category="others"]');
  
  categories.forEach((label, categorySlug) => {
    if (categorySlug !== 'others') {
      
      // Check if button already exists
      if (!document.querySelector(`.project-filters [data-category="${categorySlug}"]`)) {
        const button = document.createElement('button');
        button.className = 'project-filter-btn';
        button.setAttribute('data-category', categorySlug);
        button.textContent = label;
        
        // Add click listener
        button.addEventListener('click', function() {
          const category = this.getAttribute('data-category');
          
          // Update active state (only within project filters)
          const projectFilterButtons = document.querySelectorAll('.project-filters .project-filter-btn');
          projectFilterButtons.forEach(btn => btn.classList.remove('active'));
          this.classList.add('active');
          
          // Filter projects
          filterProjects(category);
        });
        
        // Insert before "Others" button if it exists, otherwise append
        if (othersButton) {
          filtersContainer.insertBefore(button, othersButton);
        } else {
          filtersContainer.appendChild(button);
        }
      }
    }
  });
}

function filterProjects(category) {
  const projects = document.querySelectorAll('.project[data-category]');
  
  projects.forEach(project => {
    const projectCategory = project.getAttribute('data-category');
    
    if (category === 'all' || projectCategory === category) {
      project.style.display = 'flex'; // Use flex to match CSS
      // Add fade-in animation
      project.style.opacity = '0';
      setTimeout(() => {
        project.style.opacity = '1';
      }, 50);
    } else {
      project.style.display = 'none';
    }
  });
}

// Initialize project filters when DOM is ready
$(document).ready(function() {
  // Small delay to ensure all elements are rendered
  setTimeout(initProjectFilters, 100);
});
