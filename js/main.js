const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

$('.menu-btn').onclick = e => {
  const open = $('nav').classList.toggle('open');
  e.target.setAttribute('aria-expanded', open);
};

// config.js ki details page par bharna
$$('[data-info]').forEach(el => {
  const v = el.dataset.info.split('.').reduce((o, k) => o && o[k], BUSINESS);
  if (v) el.textContent = v;
});

$('[data-info="phone"]').href = 'tel:+91' + BUSINESS.phone;
$('[data-info="email"]').href = 'mailto:' + BUSINESS.email;
$$('a[data-service]').forEach(link => link.onclick = () => {
  $('#type').value = link.dataset.service;
  $('#result').hidden = true;
});
$('nav').onclick = () => {
  $('nav').classList.remove('open');
  $('.menu-btn').setAttribute('aria-expanded', 'false');
};
const links = [...$$('nav a')];
function highlight() {
  const current = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1
    ? links.at(-1) : links.filter(a => $(a.hash).getBoundingClientRect().top <= 105).pop() || links[0];
  links.forEach(a => {
    if (a === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlight, {passive:true});
highlight();

function send(text, box) {
  box.hidden = false;
  box.textContent = '';
  if (BUSINESS.whatsapp) {
    const url = 'https://wa.me/' + BUSINESS.whatsapp + '?text=' + encodeURIComponent(text);
    window.open(url, '_blank', 'noopener');
    const a = Object.assign(document.createElement('a'), {href: url, target: '_blank', rel: 'noopener', textContent: 'Open WhatsApp'});
    box.append('Press Send in WhatsApp to complete your request. If it did not open: ', a);
  } else {
    const copy = Object.assign(document.createElement('button'), {type: 'button', className: 'btn', textContent: 'Copy message'});
    copy.onclick = () => navigator.clipboard.writeText(text).then(() => copy.textContent = 'Copied');
    const email = Object.assign(document.createElement('a'), {
      className: 'btn', textContent: 'Open email',
      href: 'mailto:' + BUSINESS.email + '?subject=Punjabi%20Food%20Services%20enquiry&body=' + encodeURIComponent(text)
    });
    box.append('Review your request, then send it from your email app. You can also copy it and email ' + BUSINESS.email + '.\n\n' + text + '\n\n', email, copy);

  }
}

// Booking calendar
if ($('#cal')) {
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const today = new Date(); today.setHours(0,0,0,0);
  let view = new Date(today.getFullYear(), today.getMonth(), 1), picked = '';

  function draw() {
    const y = view.getFullYear(), m = view.getMonth();
    $('#month').textContent = view.toLocaleDateString('en-IN', {month:'long', year:'numeric'});
    $('#prev').disabled = view <= today;
    const cal = $('#cal');
    cal.innerHTML = ['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => `<b>${d}</b>`).join('')
      + '<span></span>'.repeat(view.getDay());
    for (let n = 1; n <= new Date(y, m+1, 0).getDate(); n++) {
      const date = new Date(y, m, n), key = iso(date);
      const state = date <= today ? 'past' : BUSINESS.bookedDates.includes(key) ? 'booked'
        : BUSINESS.limitedDates.includes(key) ? 'limited' : 'open';
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = n; b.dataset.date = key;
      b.className = state + (key === picked ? ' picked' : '');
      b.disabled = state === 'past' || state === 'booked';
      b.setAttribute('aria-label', date.toDateString() + ', ' + state);
      b.setAttribute('aria-pressed', key === picked);
      b.onclick = () => {
        picked = key;
        $('#date').value = date.toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'long', year:'numeric'});
        $('#result').hidden = true;
        draw();
      };
      cal.append(b);
    }
  }
  $('#prev').onclick = () => { view.setMonth(view.getMonth()-1); draw(); };
  $('#next').onclick = () => { view.setMonth(view.getMonth()+1); draw(); };
  draw();

  const wanted = new URLSearchParams(location.search).get('type');
  if (wanted === 'tiffin') $('#type').value = 'Monthly tiffin service';

  $('#booking').onsubmit = e => {
    e.preventDefault();
    if (!picked) { $('#result').hidden = false; $('#result').textContent = 'Please pick a date on the calendar first.'; return; }
    send(`Hello Punjabi Food Services! I would like to book.
Name: ${$('#name').value}
Phone: ${$('#phone').value}
Service: ${$('#type').value}
Date: ${$('#date').value}
People / plates: ${$('#people').value}
Notes: ${$('#notes').value || '-'}`, $('#result'));
  };
}

if ($('#enquiry')) $('#enquiry').onsubmit = e => {
  e.preventDefault();
  send(`Hello Punjabi Food Services!
Name: ${$('#contact-name').value}
Phone: ${$('#contact-phone').value}
Message: ${$('#msg').value}`, $('#contact-result'));
};
