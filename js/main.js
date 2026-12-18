const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('.header');
const toggle = header.querySelector('.toggle');
const links = [...document.querySelectorAll('#menu a')];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

toggle.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));

const hero = document.querySelector('.showcase');
const parallax = hero.querySelector('.parallax');
let currentSection = -1;
let scheduled = false;
function updatePage() {
  scheduled = false;
  const threshold = innerHeight * .35;
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  const height = hero.getBoundingClientRect().height;
  header.classList.toggle('scrolled', scrollY > 24);
  if (active !== currentSection) {
    links[currentSection]?.removeAttribute('aria-current');
    links[active]?.setAttribute('aria-current', 'location');
    currentSection = active;
  }
  if (!reducedMotion.matches && scrollY < height + innerHeight) {
    parallax.style.setProperty('--shift', `${Math.min(height * .032, scrollY * .042)}px`);
  }
}
function requestUpdate() {
  if (!scheduled) requestAnimationFrame(updatePage);
  scheduled = true;
}
window.addEventListener('scroll', requestUpdate, {passive:true});
window.addEventListener('resize', requestUpdate);
updatePage();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('pending');
      observer.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px 35px'});
  document.querySelectorAll('[data-reveal]').forEach(element => {
    element.classList.add('pending');
    observer.observe(element);
  });
}

function swipe(element, move) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  element.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
    start = null;
  });
}

function changeImage(img, file, alt) {
  img.alt = alt;
  img.src = `assets/fotos/${file}.webp`;
  if (!reducedMotion.matches) {
    img.getAnimations().forEach(animation => animation.cancel());
    img.animate([{opacity:.6, transform:'scale(1.04)'}, {opacity:1, transform:'scale(1)'}],
      {duration:480, easing:'cubic-bezier(.22,.7,.27,1)'});
  }
}

const heroImage = document.querySelector('#hero-image');
const slides = [
  ['mesa-sob-pergolado', heroImage.alt],
  ['entrada-com-pranchas', 'Entrada do espaço com pranchas decorativas e cobertura colorida'],
  ['painel-por-do-sol', 'Aniversário com painel de pôr do sol e balões amarelos'],
  ['mural-tropical', 'Mural de praia com coqueiros e estantes de lembrancinhas']
];
let slide = 0;
function moveSlide(step) {
  slide = (slide + step + slides.length) % slides.length;
  changeImage(heroImage, ...slides[slide]);
  hero.querySelector('.position b').textContent = String(slide + 1).padStart(2, '0');
  hero.style.setProperty('--progress', `${100 * (slide+1) / slides.length}%`);
  hero.querySelector('.sr-only').textContent = `${slide+1} de ${slides.length}: ${heroImage.alt}`;
}
hero.querySelector('.prev').addEventListener('click', () => moveSlide(-1));
hero.querySelector('.next').addEventListener('click', () => moveSlide(1));
swipe(hero, moveSlide);

const events = document.querySelectorAll('.event-list details');
const eventImage = document.querySelector('.event-frame img');
events.forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    events.forEach(other => { if (other !== item) other.open = false; });
    if (item.dataset.alt !== eventImage.alt) changeImage(eventImage, item.dataset.photo, item.dataset.alt);
  });
});
