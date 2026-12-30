document.addEventListener('submit', function(e) {
  const form = e.target;
  if (!form || form.tagName !== 'FORM') return;

  const action = form.getAttribute('action') || '';
  if (!action.includes('/cart/add')) return;

  if (e.submitter && e.submitter.name === 'checkout') return;

  e.preventDefault();

  const submitBtn = e.submitter || form.querySelector('button[type="submit"]');
  const originalContent = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Adding...';
  }

  fetch('/cart/add.js', {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: new FormData(form)
  })
    .then(function(res) {
      if (!res.ok) throw new Error('Could not add item to cart');
      return fetch('/cart.js', { headers: { Accept: 'application/json' } });
    })
    .then(function(res) {
      return res.json();
    })
    .then(function(cart) {
      document.querySelectorAll('[data-cart-count]').forEach(function(el) {
        el.textContent = '(' + cart.item_count + ')';
      });
      if (submitBtn) {
        submitBtn.textContent = 'Added!';
        setTimeout(function() {
          submitBtn.innerHTML = originalContent;
          submitBtn.disabled = false;
        }, 1200);
      }
    })
    .catch(function() {
      if (submitBtn) {
        submitBtn.innerHTML = originalContent;
        submitBtn.disabled = false;
      }
      form.submit();
    });
});
