// Seleção do catálogo, com descrições ajustadas aos recortes públicos.
const photos = [
  ['decoracoes', 'bolo-e-arranjos', 'Bolo, flores alaranjadas e doces em mesas de madeira'],
  ['ambientes', 'mural-tropical', 'Mural de praia com palmeiras e estantes de lembrancinhas'],
  ['detalhes', 'centro-de-mesa-floral', 'Arranjo de flores sobre toalha verde-clara'],
  ['celebracoes', 'cenario-e-aniversariante', 'Primeiro aniversário com flores e balões em lilás'],
  ['ambientes', 'entrada-vista-lateral', 'Prancha floral e passagem coberta vistas de lado'],
  ['decoracoes', 'painel-por-do-sol', 'Painel com coqueiros, bolo azul e balões amarelos'],
  ['ambientes', 'entrada-com-pranchas', 'Entrada com pranchas decorativas e cobertura colorida'],
  ['celebracoes', 'mesa-vermelha-e-branca', 'Mesa de aniversário com tema de futebol em vermelho e branco'],
  ['detalhes', 'bolo-tematico-enfermagem', 'Bolo verde de dois andares com tema de enfermagem'],
  ['decoracoes', 'mesa-sob-pergolado', 'Mesa de aniversário com balões suspensos sob a cobertura de madeira'],
  ['decoracoes', 'bolo-e-borboletas', 'Bolo e lembrancinhas em uma decoração rosa com borboletas'],
  ['lazer', 'escorregador-azul', 'Brincadeira no escorregador azul ao ar livre'],
  ['decoracoes', 'painel-floral-e-doces', 'Painel floral com balões em verde e laranja e mesa de doces'],
  ['ambientes', 'recepcao-com-chapeus', 'Chapéus de palha na recepção de uma festa'],
  ['decoracoes', 'mesa-e-paineis', 'Mesa de doces com painéis cor-de-rosa e balões em tons pastel']
];
const grid = document.querySelector('.grid');
const more = document.querySelector('.more');
const filters = document.querySelectorAll('.filters button');
const viewer = document.querySelector('dialog');
const photo = viewer.querySelector('.photo');
let selection = photos;
let current = 0;
let opener;

function renderPhotos(start = 0) {
  const end = Math.min(start + 6, selection.length);
  if (start === 0) grid.replaceChildren();
  for (let i = start; i < end; i++) {
    const [, file, alt] = selection[i];
    const button = document.createElement('button');
    button.className = 'tile';
    button.setAttribute('aria-label', `Ampliar: ${alt}`);
    button.setAttribute('aria-haspopup', 'dialog');
    button.style.animationDelay = `${(i-start) * 40}ms`;
    const img = new Image();
    img.alt = alt;
    img.loading = 'lazy';
    img.src = `assets/fotos/${file}.webp`;
    button.append(img);
    button.addEventListener('click', () => {
      opener = button;
      current = i;
      showPhoto(0);
      viewer.showModal();
    });
    grid.append(button);
  }
  document.querySelector('#total').textContent = `${end} de ${selection.length} fotos`;
  more.hidden = end === selection.length;
  if (start) grid.children[start].focus({preventScroll:true});
}
filters.forEach(button => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    filters.forEach(filter => filter.setAttribute('aria-pressed', filter === button));
    const category = button.dataset.category;
    selection = photos.filter(([group]) => category === 'todas' || group === category);
    renderPhotos();
  });
});
more.addEventListener('click', () => renderPhotos(grid.childElementCount));
renderPhotos();

function showPhoto(step) {
  current = (current + step + selection.length) % selection.length;
  const [, file, alt] = selection[current];
  const img = new Image();
  img.alt = alt;
  img.src = `assets/fotos/${file}.webp`;
  photo.replaceChildren(img);
  viewer.querySelector('figcaption').textContent = `${current+1} / ${selection.length} — ${alt}`;
  viewer.querySelectorAll('.prev,.next').forEach(button => button.hidden = selection.length === 1);
}
function closePhoto() {
  if (viewer.classList.contains('closing')) return;
  const finish = () => {
    viewer.close();
    viewer.classList.remove('closing');
    opener.focus({preventScroll:true});
  };
  if (reducedMotion.matches) return finish();
  viewer.classList.add('closing');
  Promise.allSettled(viewer.getAnimations().map(animation => animation.finished)).then(finish);
}
viewer.querySelector('.close').addEventListener('click', closePhoto);
viewer.querySelector('.next').addEventListener('click', () => showPhoto(1));
viewer.querySelector('.prev').addEventListener('click', () => showPhoto(-1));
viewer.addEventListener('click', event => { if (event.target === viewer) closePhoto(); });
viewer.addEventListener('cancel', event => {
  event.preventDefault();
  closePhoto();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(-1);
  if (event.key === 'ArrowRight') showPhoto(1);
});
swipe(photo, showPhoto);
