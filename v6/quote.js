(() => {
  const clipIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 13 6-6a2.8 2.8 0 1 1 4 4l-8 8a4.2 4.2 0 1 1-6-6l8-8"/></svg>';
  const closeIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>';
  const checkIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>';

  function formMarkup(id) {
    return `
      <form class="request-form" id="${id('request-form')}" method="post" novalidate aria-describedby="${id('preview-note')}">
        <p class="selection" id="${id('selection')}" hidden></p>
        <input id="${id('selected-product')}" name="product" type="hidden">
        <div class="form-field description-field">
          <label for="${id('description')}">Описание задачи <span class="field-hint">или&nbsp;приложите файл</span></label>
          <textarea id="${id('description')}" name="description" rows="4" maxlength="4000"
            placeholder="Например, нужен мостовой кран для действующего цеха. Груз до 5 т, подкрановые пути уже есть."
            aria-describedby="${id('task-error')}"></textarea>
        </div>
        <div class="attachment-field">
          <label class="attachment-button" for="${id('attachment')}">${clipIcon}<span>Прикрепить ТЗ, чертёж или&nbsp;фото</span>
            <input id="${id('attachment')}" name="attachment" type="file" aria-describedby="${id('task-error')}">
          </label>
          <div class="file-selection" id="${id('file-selection')}" hidden>
            <span id="${id('file-name')}"></span>
            <button type="button" id="${id('remove-file')}" aria-label="Убрать прикреплённый файл">${closeIcon}</button>
          </div>
        </div>
        <p class="field-error" id="${id('task-error')}" hidden></p>
        <div class="form-fields-row">
          <div class="form-field">
            <label for="${id('city')}">Город объекта</label>
            <input id="${id('city')}" name="city" type="text" autocomplete="address-level2" maxlength="150">
          </div>
          <div class="form-field">
            <label for="${id('contact')}">Телефон или&nbsp;рабочая почта <span class="required" aria-hidden="true">*</span></label>
            <input id="${id('contact')}" name="contact" type="text" required maxlength="200" aria-describedby="${id('contact-error')}">
            <p class="field-error" id="${id('contact-error')}" hidden></p>
          </div>
        </div>
        <div class="form-submit">
          <label class="consent">
            <input id="${id('consent')}" name="consent" type="checkbox" required aria-describedby="${id('consent-error')}">
            <span>Согласен на&nbsp;<a href="privacy.html">обработку персональных данных</a></span>
          </label>
          <p class="field-error" id="${id('consent-error')}" hidden></p>
          <button class="button button--accent" type="submit" disabled>Отправить запрос</button>
          <p class="preview-note" id="${id('preview-note')}">Демонстрационная форма. Передача данных в&nbsp;предпросмотре недоступна.</p>
        </div>
      </form>
      <div id="${id('request-success')}" class="request-success" role="region" aria-labelledby="${id('success-title')}" hidden>
        ${checkIcon}
        <p id="${id('success-title')}" tabindex="-1">Данные не&nbsp;отправлены. Форма работает в&nbsp;режиме предпросмотра.</p>
        <div class="success-example">
          <p>Так выглядит подтверждение отправки</p>
          <blockquote>Запрос получен. Свяжемся с&nbsp;вами по&nbsp;указанному контакту</blockquote>
        </div>
        <button type="button" class="button button--outline" id="${id('new-request')}">Вернуться к&nbsp;форме</button>
      </div>
      <a class="text-link questionnaire" href="oprosniki.html">Заполнить технический опросник</a>`;
  }

  function showError(target, text, ...fields) {
    target.textContent = text;
    target.hidden = !text;
    for (const field of fields) {
      if (text) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  }

  function contactIsValid(value) {
    const digits = value.replace(/\D/g, '').length;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || (/^\+?[\d\s().-]+$/.test(value) && digits >= 7 && digits <= 15);
  }

  function mountForm(root, prefix = '') {
    const id = name => prefix + name;
    const get = name => root.querySelector('#' + id(name));
    root.innerHTML = formMarkup(id);

    const form = get('request-form');
    const { description, attachment, contact, consent, product } = form.elements;
    const selection = get('selection');
    const descriptionField = root.querySelector('.description-field');
    const attachmentField = root.querySelector('.attachment-field');
    const fileSelection = get('file-selection');
    const fileName = get('file-name');
    const success = get('request-success');
    const successTitle = get('success-title');
    const taskError = get('task-error');
    const contactError = get('contact-error');
    const consentError = get('consent-error');
    const defaultPlaceholder = description.placeholder;
    let priority = 'description';

    function updateFile() {
      const file = attachment.files[0];
      fileName.textContent = file?.name || '';
      fileSelection.hidden = !file;
      if (file || description.value.trim()) showError(taskError, '', description, attachment);
    }

    function setModel(model) {
      product.value = model;
      selection.textContent = model;
      selection.hidden = !model;
      description.placeholder = model ? 'Опишите груз, место установки и условия работы.' : defaultPlaceholder;
    }

    function activate(mode, model) {
      priority = mode;
      if (product.value !== model || !success.hidden) {
        form.reset();
        showError(taskError, '', description, attachment);
        showError(contactError, '', contact);
        showError(consentError, '', consent);
        updateFile();
      }
      setModel(model);
      success.hidden = true;
      form.hidden = false;
      if (mode === 'attachment') {
        if (descriptionField.nextElementSibling === attachmentField) descriptionField.before(attachmentField);
        return attachment;
      }
      if (attachmentField.nextElementSibling === descriptionField) attachmentField.before(descriptionField);
      return description;
    }

    attachment.addEventListener('change', updateFile);
    get('remove-file').addEventListener('click', () => {
      attachment.value = '';
      updateFile();
      attachment.focus();
    });
    description.addEventListener('input', () => {
      if (description.value.trim()) showError(taskError, '', description, attachment);
    });
    contact.addEventListener('input', () => {
      if (contactIsValid(contact.value.trim())) showError(contactError, '', contact);
    });
    consent.addEventListener('change', () => {
      if (consent.checked) showError(consentError, '', consent);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const taskMissing = !description.value.trim() && !attachment.files.length;
      const contactValue = contact.value.trim();
      const contactInvalid = !contactIsValid(contactValue);
      showError(taskError, taskMissing ? 'Опишите задачу или прикрепите файл.' : '', description, attachment);
      const contactMessage = contactValue ? 'Проверьте номер телефона или адрес почты.' : 'Укажите телефон или рабочую почту.';
      showError(contactError, contactInvalid ? contactMessage : '', contact);
      showError(consentError, consent.checked ? '' : 'Подтвердите согласие на обработку персональных данных.', consent);

      if (taskMissing || contactInvalid || !consent.checked) {
        const firstTaskField = priority === 'attachment' ? attachment : description;
        const firstInvalid = taskMissing ? firstTaskField : contactInvalid ? contact : consent;
        firstInvalid.focus();
        return;
      }

      const model = product.value;
      form.reset();
      setModel(model);
      updateFile();
      form.hidden = true;
      success.hidden = false;
      successTitle.focus();
    });

    get('new-request').addEventListener('click', () => activate(priority, product.value).focus());
    form.querySelector('[type="submit"]').disabled = false;
    return { activate, setModel };
  }

  const inlineRoot = document.querySelector('[data-inline-quote]');
  if (inlineRoot) {
    const inline = mountForm(inlineRoot);
    const updateDeepLink = () => {
      const model = new URLSearchParams(location.search).get('model') || '';
      inline.setModel(model.trim().slice(0, 180));
    };
    updateDeepLink();
    window.addEventListener('popstate', updateDeepLink);
  }

  const dialog = document.createElement('dialog');
  if (typeof dialog.showModal !== 'function') return;
  dialog.id = 'quote';
  dialog.className = 'quote-dialog';
  dialog.setAttribute('aria-labelledby', 'quote-title');
  dialog.innerHTML = `
    <div class="quote-header">
      <h2 id="quote-title" tabindex="-1">Запросить коммерческое предложение</h2>
      <button class="quote-close" type="button" aria-label="Закрыть форму">${closeIcon}</button>
    </div>
    <div class="quote-body">
      <div data-quote-fields></div>
    </div>`;
  document.body.append(dialog);
  const modal = mountForm(dialog.querySelector('[data-quote-fields]'), 'quote-');
  const heading = dialog.querySelector('#quote-title');
  let opener;
  let startedOutside = false;

  function outsideDialog(event) {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  }

  dialog.querySelector('.quote-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', (event) => {
    startedOutside = event.target === dialog && outsideDialog(event);
  });
  dialog.addEventListener('click', (event) => {
    if (startedOutside && event.target === dialog && outsideDialog(event)) dialog.close();
    startedOutside = false;
  });
  dialog.addEventListener('close', () => {
    const active = document.activeElement;
    if (dialog.open || (active && active !== document.body && !dialog.contains(active))) return;
    const focusTarget = opener?.getClientRects().length ? opener : document.querySelector('.menu-toggle');
    focusTarget?.focus({ preventScroll: true });
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-request]');
    if (!trigger || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = trigger;
    const mode = trigger.dataset.request;
    const model = (trigger.dataset.product || '').trim().slice(0, 180);
    const input = modal.activate(mode, model);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (matchMedia('(max-width: 760px)').matches) heading.focus({ preventScroll: true });
    else input.focus({ preventScroll: true });
  });
})();
