const form = document.querySelector('#diary-form');
const title = document.querySelector('#title');
const content = document.querySelector('#content');
const list = document.querySelector('#list');
const status = document.querySelector('#status');
const save = document.querySelector('#save');
const cancel = document.querySelector('#cancel');
let editingId = null;
let busy = false;

async function api(url = '/api/diaries', options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || '요청에 실패했습니다.');
  return data;
}
function notify(message, error = false) {
  status.textContent = message;
  status.classList.toggle('error', error);
}
function resetEditor() {
  editingId = null;
  form.reset();
  document.querySelector('#form-heading').textContent = '일기 쓰기';
  save.textContent = '저장하기';
  cancel.hidden = true;
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function render(entries) {
  list.replaceChildren();
  document.querySelector('#count').textContent = `총 ${entries.length}개`;
  if (!entries.length) list.append(element('p', '아직 작성한 일기가 없습니다.', 'empty'));
  for (const entry of entries) {
    const card = document.createElement('article');
    const date = new Date(entry.createdAt);
    const time = element('time', date.toLocaleString('ko-KR'));
    time.dateTime = date.toISOString();
    const actions = document.createElement('div');
    actions.className = 'actions';
    const edit = element('button', '수정', 'secondary');
    edit.addEventListener('click', () => {
      if (busy) return;
      editingId = entry._id;
      title.value = entry.title;
      content.value = entry.content;
      document.querySelector('#form-heading').textContent = '일기 수정';
      save.textContent = '수정 저장';
      cancel.hidden = false;
      title.focus();
      document.querySelector('#editor').scrollIntoView({ behavior: 'smooth' });
    });
    const del = element('button', '삭제', 'danger');
    del.addEventListener('click', async () => {
      if (busy || !confirm('이 일기를 삭제하시겠습니까?')) return;
      busy = true;
      save.disabled = true;
      try {
        await api(`/api/diaries/${entry._id}`, { method: 'DELETE' });
        if (editingId === entry._id) resetEditor();
        notify('일기가 삭제되었습니다.');
        await load();
      } catch (error) { notify(error.message, true); }
      finally { busy = false; save.disabled = false; }
    });
    actions.append(edit, del);
    card.append(element('h3', entry.title), time, element('p', entry.content), actions);
    list.append(card);
  }
}
async function load() {
  try { render(await api()); }
  catch (error) { notify('목록을 불러오지 못했습니다: ' + error.message, true); }
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy) return;
  busy = true;
  save.disabled = true;
  const id = editingId;
  try {
    await api(id ? `/api/diaries/${id}` : '/api/diaries', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: title.value, content: content.value })
    });
    resetEditor();
    notify(id ? '일기가 수정되었습니다.' : '일기가 저장되었습니다.');
    await load();
  } catch (error) { notify(error.message, true); }
  finally { busy = false; save.disabled = false; }
});
cancel.addEventListener('click', () => { if (!busy) resetEditor(); });
load();
