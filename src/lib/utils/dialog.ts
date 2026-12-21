/**
 * Closes a modal dialog on a tap on its backdrop, and returns the cleanup.
 * closedby="any" does this, but older Safari and Firefox ignore it. A backdrop
 * tap targets the dialog itself, outside its box. As with closedby, a press
 * that starts inside the dialog, such as a text selection, does not count.
 */
export function closeOnBackdrop(dialog: HTMLDialogElement, close: () => void) {
	let pressedBackdrop = false

	const onBackdrop = (event: MouseEvent) => {
		const box = dialog.getBoundingClientRect()

		const outside =
			event.clientX < box.left ||
			event.clientX > box.right ||
			event.clientY < box.top ||
			event.clientY > box.bottom

		return event.target === dialog && outside
	}

	const press = (event: PointerEvent) => {
		pressedBackdrop = onBackdrop(event)
	}

	const click = (event: MouseEvent) => {
		if (pressedBackdrop && onBackdrop(event)) close()
		pressedBackdrop = false
	}

	dialog.addEventListener('pointerdown', press)
	dialog.addEventListener('click', click)

	return () => {
		dialog.removeEventListener('pointerdown', press)
		dialog.removeEventListener('click', click)
	}
}
