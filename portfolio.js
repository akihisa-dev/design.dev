const gallery = document.querySelector('.works');
const theme = document.querySelector('#theme');
const layouts = document.querySelectorAll('.views button');
const params = new URLSearchParams(location.search);

// The static links work on their own and are the only allowed preview sources.
const projects = Array.from(gallery.querySelectorAll('.project'), link => ({
  link,
  source: link.href,
  id: link.getAttribute('href').split('/')[1],
  name: link.querySelector('h2').textContent,
}));

function pageFor(project) {
  const url = new URL('./index.html', location.href);
  if (project) url.searchParams.set('work', project.id);
  if (gallery.dataset.layout === 'list') url.searchParams.set('view', 'list');
  if (document.documentElement.classList.contains('dark')) url.searchParams.set('theme', 'dark');
  return url.href;
}

function setPreferences(layout, dark) {
  gallery.dataset.layout = layout;
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', dark);
  for (const button of layouts) {
    button.setAttribute('aria-pressed', button.dataset.layout === layout);
  }
  for (const project of projects) {
    project.link.href = pageFor(project);
  }
}

function changeView(layout, dark) {
  setPreferences(layout, dark);
  // File URLs can restrict query changes. Keep the choice on the history entry too.
  const url = new URL(location.href);
  if (url.protocol !== 'file:') url.search = new URL(pageFor(projects[selected])).search;
  history.replaceState({ layout, dark }, '', url);
}

function showGallery() {
  document.querySelector('.heading sup').textContent = '(' + String(projects.length).padStart(2, '0') + ')';
  document.querySelector('.views').hidden = false;
  theme.hidden = false;
  for (const button of layouts) {
    button.addEventListener('click', () => {
      changeView(button.dataset.layout, document.documentElement.classList.contains('dark'));
    });
  }
  theme.addEventListener('click', () => {
    changeView(gallery.dataset.layout, !document.documentElement.classList.contains('dark'));
  });

  const about = document.querySelector('#about');
  const open = document.querySelector('#about-button');
  open.hidden = false;
  open.addEventListener('click', () => about.showModal());
  about.addEventListener('click', event => {
    if (event.target !== about) return;
    const rect = about.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) about.close();
  });
}

function showProject(index) {
  const project = projects[index];
  const viewer = document.querySelector('.viewer');
  document.querySelector('.portfolio').hidden = true;
  viewer.hidden = false;
  document.title = project.name + ' — design.dev';
  viewer.querySelector('h1').textContent = project.name;
  document.querySelector('#back').href = pageFor();
  const next = document.querySelector('#next');
  const following = projects[(index + 1) % projects.length];
  next.hidden = projects.length < 2;
  next.href = pageFor(following);
  next.setAttribute('aria-label', '次の作品 ' + following.name);

  const frame = document.createElement('iframe');
  frame.title = project.name;
  // Keep comparisons on the same section, including links copied from the viewer.
  const section = /^#[a-z-]+$/.test(location.hash) ? location.hash : '';
  // Keep the board alive during a switch, including its edits and playback.
  next.before(theme);
  theme.hidden = false;
  const origin = location.protocol === 'file:' ? '*' : location.origin;
  function sendTheme() {
    const dark = document.documentElement.classList.contains('dark');
    frame.contentWindow.postMessage({ boardTheme: dark ? 'dark' : 'light' }, origin);
  }
  function syncViewer(dark) {
    changeView(gallery.dataset.layout, dark);
    document.querySelector('#back').href = pageFor();
    const hash = next.hash;
    next.href = pageFor(following) + hash;
  }
  theme.onclick = () => {
    syncViewer(!document.documentElement.classList.contains('dark'));
    sendTheme();
  };
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || (origin !== '*' && event.origin !== origin)) return;
    if (event.data?.boardReady) sendTheme();
    const mode = event.data?.boardTheme;
    if (mode === 'dark' || mode === 'light') syncViewer(mode === 'dark');
  });
  frame.src = project.source + section;
  next.hash = section;
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument;
    if (!doc) return;
    const sections = [...doc.querySelectorAll('#overview, .spec, .group')];
    function updateNext() {
      const atEnd = doc.documentElement.scrollHeight - doc.documentElement.scrollTop <= frame.clientHeight + 2;
      const current = atEnd ? sections.at(-1) : sections.findLast(node => {
        const top = node.getBoundingClientRect().top;
        // A sticky preview can occupy additional space above the section.
        return top <= 100 || top <= parseFloat(frame.contentWindow.getComputedStyle(node).scrollMarginTop) + 2;
      });
      const hash = current && current.id !== 'overview' ? '#' + current.id : '';
      next.hash = hash;
      if (location.protocol !== 'file:' && hash !== location.hash) {
        history.replaceState(history.state, '', location.pathname + location.search + hash);
      }
    }
    doc.addEventListener('scroll', updateNext, { passive: true });
    frame.contentWindow.addEventListener('resize', updateNext);
    requestAnimationFrame(updateNext);
  });
  viewer.append(frame);
}

setPreferences(
  history.state?.layout ?? (params.get('view') === 'list' ? 'list' : 'grid'),
  history.state?.dark ?? (params.get('theme') === 'dark'),
);
const selected = projects.findIndex(project => project.id === params.get('work'));
if (selected < 0) showGallery();
else showProject(selected);
