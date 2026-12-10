/**
 * True for a click on the backdrop of a modal dialog. closedby="any" closes a
 * dialog on a backdrop tap, but older Safari and Firefox ignore it. A backdrop
 * tap targets the dialog itself, outside its box.
 */
export function isBackdropClick(event: MouseEvent, dialog: HTMLDialogElement) {
	const box = dialog.getBoundingClientRect()

	const outside =
		event.clientX < box.left ||
		event.clientX > box.right ||
		event.clientY < box.top ||
		event.clientY > box.bottom

	return event.target === dialog && outside
}
