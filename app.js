const categories = ['原型设计', 'PRD需求文档', '思维导图', '流程图', '产品规划', '其他'];
const $ = selector => document.querySelector(selector);
const modal = $('#modal');
let category = '全部';
let works = [];

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, action, className = 'outline') {
  const node = el('button', text, className);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function show(title, content) {
  modal.classList.toggle('prd-modal', content.classList.contains('prd-content'));
  $('#modal-title').textContent = title;
  $('#modal-body').replaceChildren(content);
  if (!modal.open) modal.showModal();
}

function asset(work, key) {
  return work[key + 'Path'];
}

function tagsFor(work) {
  const tags = el('div', '', 'tags');
  for (const tag of work.tags) tags.append(el('span', tag));
  return tags;
}

function coverFor(work, className) {
  const img = el('img', '', className);
  img.src = asset(work, 'cover');
  img.alt = '';
  return img;
}

function detail(work) {
  const body = el('div', '', work.category === 'PRD需求文档' ? 'prd-content' : '');
  if (work.cover && !work.gallery?.length) body.append(coverFor(work, 'detail-cover'));
  body.append(el('p', work.category, 'eyebrow'),
    el('p', work.description || '暂无简介', 'description'), tagsFor(work));
  if (work.gallery?.length) {
    const gallery = el('div', '', 'design-gallery');
    for (const item of work.gallery) {
      const figure = el('figure');
      const image = el('img');
      image.src = item.path;
      image.alt = item.label;
      image.loading = 'lazy';
      figure.append(image, el('figcaption', item.label));
      gallery.append(figure);
    }
    body.append(gallery);
  }
  const actions = el('div', '', 'actions');
  if (work.link) {
    const link = el('a', '打开作品外链', 'outline');
    link.href = work.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    actions.append(link);
  }
  if (work.attachment) {
    const link = el('a', '下载 ' + work.attachment, 'outline');
    link.href = asset(work, 'attachment');
    link.download = work.attachment;
    actions.append(link);
  }
  body.append(actions);
  show(work.title, body);
}

function render() {
  const filters = $('#filters');
  filters.replaceChildren();
  for (const name of ['全部', ...categories]) {
    const tab = button(name, () => {
      category = name;
      render();
      [...filters.children].find(item => item.textContent === name).focus();
    });
    tab.setAttribute('aria-pressed', name === category);
    filters.append(tab);
  }
  const query = $('#search').value.trim().toLowerCase();
  const visible = works.filter(work => (category === '全部' || work.category === category)
    && [work.title, work.description, ...work.tags].join(' ').toLowerCase().includes(query));
  $('#status').textContent = visible.length ? visible.length + ' 件作品' : '';
  const grid = $('#grid');
  grid.replaceChildren();
  if (!visible.length) {
    grid.append(el('div', query || category !== '全部' ? '没有符合条件的作品。'
      : '作品整理中，已发布的作品将在这里展示。', 'empty'));
  }
  for (const work of visible) {
    const card = el('article', '', 'card');
    const body = el('div', '', 'card-body');
    card.append(work.cover ? coverFor(work, 'card-cover') : el('div', work.category, 'card-cover fallback'));
    body.append(el('div', work.category, 'eyebrow'),
      el('h3', work.title), el('p', work.description, 'excerpt'), tagsFor(work));
    const actions = el('div', '', 'actions');
    actions.append(button('查看作品', () => detail(work)));
    body.append(actions);
    card.append(body);
    grid.append(card);
  }
}


modal.setAttribute('aria-labelledby', 'modal-title');
$('#search').addEventListener('input', render);
render();
fetch('./works.json').then(response => {
  if (!response.ok) throw new Error();
  return response.json();
}).then(records => {
  works = records;
  render();
}).catch(() => {
  $('#status').textContent = '暂时无法读取作品，请稍后刷新。';
});
