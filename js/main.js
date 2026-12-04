// Tells the CSS that JavaScript is available
document.documentElement.classList.add('js');

// ----- 1. Mobile menu: show or hide the navigation -----
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
toggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', isOpen); // for screen readers
});

// ----- 2. Menu page: filter dishes by cuisine -----
const filterButtons = document.querySelectorAll('[data-filter]');
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const choice = button.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute('aria-pressed', b === button));
    document.querySelectorAll('[data-group]').forEach((group) => {
      group.hidden = choice !== 'all' && group.dataset.group !== choice;
    });
  });
});

// ----- 3. Gallery page: lightbox -----
const lightbox = document.querySelector('.lightbox');
if (lightbox) {
  const links = [...document.querySelectorAll('.gallery a')];
  const bigImage = lightbox.querySelector('img');
  let current = 0;

  const show = (index) => {
    current = (index + links.length) % links.length; // wraps around at both ends
    bigImage.src = links[current].href;
    bigImage.alt = links[current].querySelector('img').alt;
  };

  links.forEach((link, i) => link.addEventListener('click', (event) => {
    event.preventDefault(); // stay on the page
    show(i);
    lightbox.showModal();
  }));
  lightbox.querySelectorAll('[data-step]').forEach((b) =>
    b.addEventListener('click', () => show(current + Number(b.dataset.step))));
  lightbox.querySelector('[data-close]').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
}

// ----- 4. Contact page: booking form -----
const form = document.querySelector('#booking-form');
if (form) {
  const status = document.querySelector('#form-status');

  // Do not allow past dates (uses the visitor's local date)
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  form.elements.date.min = now.toISOString().slice(0, 10);

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // the browser has already checked required fields
    const data = new FormData(form);

    // Fallback: no Formspree ID yet, so open the visitor's email app
    if (form.action.includes('YOUR_FORM_ID')) {
      const body = [...data].map(([key, value]) => `${key}: ${value}`).join('\n');
      window.location.href = 'mailto:spicegardenram@gmail.com?subject=' +
        encodeURIComponent('Booking request') + '&body=' + encodeURIComponent(body);
      status.textContent = 'Your email app should open. Press send there to complete your request.';
      return;
    }

    status.textContent = 'Sending…';
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      status.textContent = 'Thank you. We will contact you to confirm.';
    } catch (error) {
      status.textContent = 'Could not send. Please call 8292682001.';
    }
  });
}
