// Ambajogai Connect — home page behaviour (progressive enhancement only).
// The page works fully without JavaScript; this adds small quality-of-life touches.

// Basic client-side validation for the discovery search form:
// hand off to the results page only with a non-empty query.
const form = document.querySelector('[data-search-form]');
if (form) {
  form.addEventListener('submit', (event) => {
    const input = form.querySelector('input[name="q"]');
    if (!input.value.trim()) {
      event.preventDefault();
      input.reportValidity();
      input.focus();
    }
  });
}