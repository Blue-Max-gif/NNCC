// Hides the logo space until public/nncc.jpg has been added.
document.querySelectorAll('img.logo').forEach((img) => {
  const hide = () => { img.hidden = true; };
  if (img.complete && !img.naturalWidth) hide();
  else img.addEventListener('error', hide);
});
