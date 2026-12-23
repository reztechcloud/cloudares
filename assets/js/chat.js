// Website assistant. Matches questions to the answers in _data/chat.yml, in the browser.
{
  const data = window.chatData;
  const KEY = 'cloudares-question';

  const make = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  const opener = make('button', { className: 'chat-open', type: 'button', textContent: 'Ask a question' });
  opener.setAttribute('aria-expanded', 'false');
  opener.setAttribute('aria-controls', 'chat');

  const log = make('div', { className: 'chat-log' });
  log.setAttribute('role', 'log');
  log.setAttribute('aria-live', 'polite');
  log.tabIndex = 0;
  log.setAttribute('aria-label', 'Conversation');
  const input = make('input', { id: 'chat-input', autocomplete: 'off', maxLength: 300, placeholder: 'Type a question' });
  input.setAttribute('aria-label', 'Your question');
  const close = make('button', { type: 'button', className: 'chat-close', textContent: 'Close' });
  const ask = make('form', { className: 'chat-ask' }, input, make('button', { className: 'btn', type: 'submit', textContent: 'Ask' }));
  const panel = make('section', { id: 'chat', className: 'chat', hidden: true },
    make('header', {}, make('div', {}, make('b', { textContent: 'Cloudares assistant' }), make('small', { textContent: 'Automated answers' })), close),
    log, ask);
  panel.setAttribute('aria-label', 'Cloudares assistant');
  document.body.append(panel, opener);

  const say = (text, who = 'bot') => {
    const bubble = make('div', { className: `chat-msg ${who}` }, make('p', { textContent: text }));
    log.append(bubble);
    return bubble;
  };
  const link = (href, textContent, className = 'chat-link') => make('a', { href, textContent, className });
  const chips = (labels) => {
    const row = make('div', { className: 'chat-chips' });
    for (const label of labels) {
      const chip = make('button', { type: 'button', textContent: label });
      chip.addEventListener('click', () => { reply(label); input.focus({ preventScroll: true }); });
      row.append(chip);
    }
    log.append(row);
  };
  // Hand the question to the contact form, on this page or the next.
  const toForm = (question, label) => {
    const a = link('contact.html', label);
    a.addEventListener('click', () => {
      try { sessionStorage.setItem(KEY, question); } catch { /* storage unavailable */ }
    });
    return a;
  };

  const find = (question) => {
    const text = ` ${question.toLowerCase().replace(/[^a-z0-9-]+/g, ' ').trim()} `;
    let best = null;
    let top = 0;
    for (const topic of data.topics) {
      let score = 0;
      for (const word of topic.words) {
        if (text.includes(` ${word} `) || text.includes(` ${word}s `)) score += 1 + word.split(' ').length * 2 + word.length / 50;
      }
      if (score > top) { top = score; best = topic; }
    }
    return best;
  };

  const reply = (question) => {
    say(question, 'me');
    const topic = find(question);
    if (!topic) {
      say(data.fallback).append(toForm(question, 'Yes, open the contact form'));
    } else if (topic.service) {
      const s = data.services[topic.service];
      const bubble = say(s.short);
      bubble.append(make('ul', {}, ...s.offers.map((o) => make('li', { textContent: o }))));
      bubble.append(link(topic.service, `More on ${s.name.replace(/^(?!AI|Salesforce)./, (c) => c.toLowerCase())}`), toForm(question, 'Ask our team'));
    } else if (topic.offices) {
      const bubble = say('Our offices:');
      for (const o of data.offices) bubble.append(make('p', {}, make('b', { textContent: `${o.city}, ${o.role.replace(/^(?!India)./, (c) => c.toLowerCase())}` }), make('br'), o.lines.join(', ')));
    } else if (topic.contact) {
      say('You can call, email, or send a message with our contact form.')
        .append(link(`tel:${data.phoneLink}`, data.phone), link(`mailto:${data.email}`, data.email), toForm('', 'Open the contact form'));
    } else {
      const bubble = say(topic.text);
      if (topic.page) bubble.append(link(topic.page, topic.label));
    }
    const last = log.querySelectorAll('.me');
    log.scrollTo({ top: last[last.length - 1].offsetTop - 12 });
  };

  const toggle = (open) => {
    panel.hidden = !open;
    opener.hidden = open;
    opener.setAttribute('aria-expanded', open);
    if (open) {
      if (!log.childElementCount) { say(data.start); chips(data.suggestions); }
      input.focus({ preventScroll: true });
    } else {
      opener.focus({ preventScroll: true });
    }
  };
  opener.addEventListener('click', () => toggle(true));
  close.addEventListener('click', () => toggle(false));
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  ask.addEventListener('submit', (e) => {
    e.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    input.value = '';
    reply(question);
  });

  const message = document.getElementById('message');
  if (message) {
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved && !message.value) message.value = saved;
      sessionStorage.removeItem(KEY);
    } catch { /* storage unavailable */ }
  }
}
