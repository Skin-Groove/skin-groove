// React 19 passes unknown attributes to the DOM, but its types lack `closedby`.
// https://developer.mozilla.org/docs/Web/HTML/Reference/Elements/dialog#closedby
import 'react'

declare module 'react' {
	interface DialogHTMLAttributes<T> extends HTMLAttributes<T> {
		closedby?: 'any' | 'closerequest' | 'none'
	}
}
