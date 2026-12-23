const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const drop = document.querySelector('.drop');

menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});

document.addEventListener('click', (e) => {
  if (!drop.contains(e.target)) drop.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !drop.open) return;
  drop.open = false;
  drop.querySelector('summary').focus();
});

// Send the contact form in place. Without JavaScript it posts normally.
const form = document.getElementById('contact');
if (form) {
  const status = form.querySelector('.status');
  const button = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'Thank you. Your message has been sent and we will be in touch.';
    } catch {
      status.textContent = 'Sorry, that did not send. Please email or call us using the details on this page.';
    }
    button.disabled = false;
  });
}
