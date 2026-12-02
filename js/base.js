/* ---------- Header turns solid on scroll ---------- */
const header = document.querySelector('.site-header');

if (header) {
  const updateHeader = () => {
    header.classList.toggle('is-solid', window.scrollY > 40);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* ---------- Mobile menu ---------- */
const menuOpenButton = document.querySelector('#menu-open-button');
const menuCloseButton = document.querySelector('#menu-close-button');

if (menuOpenButton && menuCloseButton) {
  // open the slide-in menu
  menuOpenButton.addEventListener('click', () => {
    document.body.classList.add('show-mobile-menu');
  });

  // close with the X button
  menuCloseButton.addEventListener('click', () => {
    document.body.classList.remove('show-mobile-menu');
  });

  // close when a link is tapped
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      document.body.classList.remove('show-mobile-menu');
    });
  });

  // close when the dark overlay is clicked
  document.addEventListener('click', (e) => {
    if (
      document.body.classList.contains('show-mobile-menu') &&
      !e.target.closest('.site-nav__menu') &&
      !e.target.closest('#menu-open-button')
    ) {
      document.body.classList.remove('show-mobile-menu');
    }
  });
}