// Pricing Calculator
const callVolumeSlider = document.getElementById('call-volume');
const sliderBubble = document.getElementById('slider-bubble');
const monthlyCostDisplay = document.getElementById('monthly-cost');
const qualifiedCallsDisplay = document.getElementById('qualified-calls');
const roiValueDisplay = document.getElementById('roi-value');

const COST_PER_CALL = 4;
const AVG_JOB_VALUE = 500;

function updatePricing() {
  const callsPerWeek = parseInt(callVolumeSlider.value);
  const callsPerMonth = callsPerWeek * 4;
  const monthlyCost = callsPerMonth * COST_PER_CALL;
  const roiValue = AVG_JOB_VALUE - monthlyCost;
  
  // Update slider bubble position
  const percent = callsPerWeek / 100;
  if (sliderBubble) {
    sliderBubble.style.left = `calc(${percent * 100}% + ${(0.5 - percent) * 28}px)`;
    sliderBubble.textContent = callsPerWeek;
  }
  
  if (monthlyCostDisplay) monthlyCostDisplay.textContent = monthlyCost.toLocaleString();
  if (qualifiedCallsDisplay) qualifiedCallsDisplay.textContent = callsPerMonth;
  if (roiValueDisplay) roiValueDisplay.textContent = Math.abs(roiValue).toLocaleString();
}

if (callVolumeSlider) {
  callVolumeSlider.addEventListener('input', updatePricing);
  updatePricing();
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const navHeight = document.querySelector('.nav')?.offsetHeight || 0;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 20;
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// Form submission - wired to n8n webhook → Supabase + GHL
const signupForm = document.querySelector('.signup-form');
const SIGNUP_WEBHOOK_URL = 'https://poppadubs.app.n8n.cloud/webhook/aiservicecalls-signup';

if (signupForm) {
  signupForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const data = {
      owner_name: formData.get('name'),
      business_name: formData.get('business'),
      phone: formData.get('phone'),
      email: formData.get('email'),
      trade: formData.get('trade'),
      service_area: formData.get('location'),
      signup_source: 'landing_page',
      timestamp: new Date().toISOString()
    };
    
    const button = this.querySelector('button[type="submit"]');
    const originalText = button.innerHTML;
    
    button.innerHTML = '<span>Creating your account...</span>';
    button.disabled = true;
    button.style.opacity = '0.7';

    try {
      const response = await fetch(SIGNUP_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) throw new Error('Signup failed');

      const result = await response.json();
      
      // Show success with forwarding number
      button.innerHTML = '<span>✓ Account created! Check your email for login.</span>';
      button.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      button.style.opacity = '1';
      
      // Show forwarding number if returned
      if (result.forwarding_number) {
        const note = this.querySelector('.form-note');
        note.innerHTML = `<strong>Your forwarding number:</strong> ${result.forwarding_number}<br>Add this to your phone system to start capturing calls!`;
        note.style.color = '#10b981';
      }
      
      this.reset();
      
    } catch (error) {
      console.error('Signup error:', error);
      button.innerHTML = '<span>Something went wrong. Try again.</span>';
      button.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      
      setTimeout(() => {
        button.innerHTML = originalText;
        button.style.background = '';
        button.disabled = false;
      }, 3000);
      return;
    }

    // Reset button after delay
    setTimeout(() => {
      button.innerHTML = originalText;
      button.style.background = '';
      button.disabled = false;
    }, 5000);
  });
}

// Parallax effect on scroll for floating stats
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      const scrolled = window.pageYOffset;
      const stats = document.querySelectorAll('.floating-stat');
      stats.forEach((stat, i) => {
        const speed = i === 0 ? 0.1 : -0.1;
        stat.style.transform = `translateY(calc(-50% + ${scrolled * speed}px))`;
      });
      ticking = false;
    });
    ticking = true;
  }
});

// Intersection Observer for fade-in animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Apply fade-in to cards
document.querySelectorAll('.pain-card, .setup-step, .why-card, .faq-item').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});
