const photo = document.querySelector('#product-photo');
const photoLink = document.querySelector('#product-photo-link');
const thumbnails = [...document.querySelectorAll('.product-thumb')];
const photoDialog = document.querySelector('#photo-dialog');
const enlargedPhoto = document.querySelector('#photo-dialog-image');
const galleryStatus = document.querySelector('#product-gallery-status');
const animateGallery = window.matchMedia('(prefers-reduced-motion: no-preference)');

photo.addEventListener('load', () => {
  if (animateGallery.matches) photo.animate([{ opacity: .5 }, { opacity: 1 }], { duration: 250, easing: 'ease-out' });
});

for (const thumbnail of thumbnails) {
  thumbnail.addEventListener('click', (event) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    for (const item of thumbnails) item.removeAttribute('aria-current');
    thumbnail.setAttribute('aria-current', 'true');
    photoLink.href = thumbnail.href;
    photo.alt = thumbnail.dataset.alt;
    photo.src = thumbnail.href;
    galleryStatus.textContent = thumbnail.getAttribute('aria-label');
  });
}

photoLink.addEventListener('click', (event) => {
  if (!photoDialog.showModal || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  enlargedPhoto.alt = photo.alt;
  enlargedPhoto.src = photoLink.href;
  photoDialog.showModal();
});
