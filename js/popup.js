// ============================================================================
// POPUP.JS - La ventana que sale al entrar en la home (data/popup.json)
// ============================================================================
// Sale una vez por visita (sessionStorage). El botón abre un correo ya
// escrito: quien compra solo tiene que poner su nombre.

import { getPopup } from './carga.js';
import { getCurrentLang, getTranslation } from './i18n.js';

const SEEN = 'e3000-popup';
const DELAY = 900; // que primero se vea el logo

// sessionStorage puede estar bloqueado: entonces sale en cada carga
const seen = () => { try { return !!sessionStorage.getItem(SEEN); } catch { return false; } };
const markSeen = () => { try { sessionStorage.setItem(SEEN, '1'); } catch { /* nada */ } };

const mailto = ({ to, subject, body }, lang) => {
  const text = (body[lang] || body.ca).join('\r\n\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(getTranslation(subject, lang))}&body=${encodeURIComponent(text)}`;
};

export async function initPopup() {
  if (seen()) return;
  const data = await getPopup();
  if (!data.visible) return;
  window.setTimeout(() => openPopup(data), DELAY);
}

function openPopup(data) {
  const lang = getCurrentLang();
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const dialog = el('dialog', 'avis');
  dialog.tabIndex = -1;
  const title = el('h2', '', getTranslation(data.title, lang));
  title.id = 'avis-titol';
  dialog.setAttribute('aria-labelledby', title.id);

  const close = el('button', 'avis-tanca', '×');
  close.type = 'button';
  close.setAttribute('aria-label', getTranslation({ ca: 'Tancar', es: 'Cerrar', en: 'Close' }, lang));
  close.addEventListener('click', () => dialog.close());

  const button = el('a', 'servei-cta', getTranslation(data.button, lang));
  button.href = mailto(data.mail, lang);
  const buttonRow = el('p', 'avis-boto');
  buttonRow.append(button);

  dialog.append(close, title);
  if (data.text) dialog.append(el('p', '', getTranslation(data.text, lang)));
  if (data.price) dialog.append(el('p', '', getTranslation(data.price, lang)));
  dialog.append(buttonRow);

  // Clic fuera: el fondo cuenta como el propio dialog, así que se mira la posición
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => dialog.remove());

  document.body.append(dialog);
  dialog.showModal();
  dialog.focus(); // el foco, en la ventana y no en la ×
  markSeen();
}
