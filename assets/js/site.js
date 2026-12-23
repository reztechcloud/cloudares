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
