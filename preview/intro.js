const unlockStep = document.querySelector('#unlock');
const aboutStep = document.querySelector('#about');
const aboutTitle = document.querySelector('#about-title');
const fingerprint = document.querySelector('#fingerprint');
const holdDuration = 850;
fingerprint.style.setProperty('--hold-duration', `${holdDuration}ms`);

let activePointer = null;
let holdTimer;

function cancelHold() {
  clearTimeout(holdTimer);
  activePointer = null;
  fingerprint.removeAttribute('data-holding');
}

function showAbout() {
  cancelHold();
  unlockStep.hidden = true;
  aboutStep.hidden = false;
  aboutTitle.focus();
}

fingerprint.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || activePointer !== null) return;

  activePointer = event.pointerId;
  fingerprint.setPointerCapture(activePointer);
  fingerprint.setAttribute('data-holding', '');
  holdTimer = setTimeout(showAbout, holdDuration);
});

fingerprint.addEventListener('pointermove', event => {
  if (event.pointerId !== activePointer) return;

  const bounds = fingerprint.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) cancelHold();
});

for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  fingerprint.addEventListener(eventName, event => {
    if (event.pointerId === activePointer) cancelHold();
  });
}

fingerprint.addEventListener('contextmenu', event => event.preventDefault());
// Keep the synthesized click from moving focus after the sensor disappears.
fingerprint.addEventListener('touchstart', event => event.preventDefault(), { passive: false });
fingerprint.addEventListener('click', event => {
  if (event.detail === 0) showAbout();
});
window.addEventListener('blur', cancelHold);
document.querySelector('#skip-hold').addEventListener('click', showAbout);

aboutStep.hidden = true;
unlockStep.hidden = false;
