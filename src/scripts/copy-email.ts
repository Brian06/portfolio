/** "Copy email address" button with an announced result and a keyboard fallback. */
export function initCopyEmail(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-copy]');
  const label = document.querySelector<HTMLElement>('[data-copy-label]');
  const status = document.querySelector<HTMLElement>('[data-copy-status]');
  if (!button) return;

  const idleLabel = label?.textContent ?? 'Copy email address';
  let timer: number | undefined;

  button.addEventListener('click', async () => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(button.dataset.copy ?? '');
    } catch {
      copied = false;
      const mail = document.querySelector('[data-mail]');
      if (mail) window.getSelection()?.selectAllChildren(mail);
    }

    if (label) label.textContent = copied ? 'Email address copied' : 'Email address selected';
    if (status)
      status.textContent = copied
        ? 'Email address copied'
        : 'Email address selected. Please copy it with your keyboard.';

    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (label) label.textContent = idleLabel;
      if (status) status.textContent = '';
    }, 2600);
  });
}
