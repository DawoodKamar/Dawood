import { onPage } from '../../r3/shared/chrome.js'

onPage('nova', () => {
  const film = document.querySelector('.archive')
  const frames = [...film.querySelectorAll('.negative')]
  const buttons = [...film.querySelectorAll('button')]
  const controller = new AbortController()
  const { signal } = controller
  function show(index) {
    frames.forEach((frame, i) => {
      frame.hidden = index !== i
      buttons[i].setAttribute('aria-pressed', String(i === index))
    })
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => show(index), { signal })
    button.addEventListener('keydown', (event) => {
      const n = frames.length
      const next = { ArrowRight: (index + 1) % n, ArrowLeft: (index + n - 1) % n, Home: 0, End: n - 1 }[event.key]
      if (next == null) return
      event.preventDefault()
      buttons[next].focus()
      show(next)
    }, { signal })
  })
  show(0)
  film.querySelector('.negatives').dataset.ready = ''
  // A passing cursor must not open a flashback while the reader scrolls.
  const pointer = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine)')
  for (const link of document.querySelectorAll('[data-door]')) {
    link.addEventListener('pointermove', event => {
      if (pointer.matches && event.pointerType === 'mouse' && (event.movementX || event.movementY)) {
        link.toggleAttribute('data-inspecting', true)
      }
    }, { signal, passive: true })
    link.addEventListener('pointerleave', () => link.removeAttribute('data-inspecting'), { signal })
  }

  const message = document.querySelector('textarea')
  message.addEventListener('input', () => {
    message.setCustomValidity(message.value && !message.value.trim() ? 'Please enter a message.' : '')
  }, { signal })
  return () => controller.abort()
})
