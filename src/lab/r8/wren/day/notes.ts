// Margin notes: each underlined phrase is a button that opens its own note.
export function initNotes(root: ParentNode = document) {
  const marks = [...root.querySelectorAll<HTMLButtonElement>('button.mark[aria-controls]')];
  const set = (mark: HTMLButtonElement, open: boolean) => {
    mark.setAttribute('aria-expanded', String(open));
    document.getElementById(mark.getAttribute('aria-controls')!)?.classList.toggle('open', open);
  };
  for (const mark of marks) {
    mark.addEventListener('click', () => set(mark, mark.getAttribute('aria-expanded') !== 'true'));
  }
  for (const all of root.querySelectorAll<HTMLButtonElement>('[data-notes-all]')) {
    const scope = all.closest('[data-notes]') ?? document;
    const mine = marks.filter(mark => scope.contains(mark));
    all.addEventListener('click', () => {
      const open = all.getAttribute('aria-pressed') !== 'true';
      mine.forEach(mark => set(mark, open));
      all.setAttribute('aria-pressed', String(open));
      all.textContent = open ? all.dataset.less! : all.dataset.more!;
    });
  }
}
