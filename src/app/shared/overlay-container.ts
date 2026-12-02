import { dataNoPortalLayoutStylesKey, dataStyleIdAttribute, dataStyleIdKey } from '@onecx/angular-utils'

/**
 * Creates an unpositioned, body-level container that a remote appends its PrimeNG overlay panels to
 * instead of the clipping component element. The panel is no longer rendered inside (and clipped by)
 * the remote's `<p-select>`; it is appended directly under `document.body`, so the page header can
 * no longer clip it.
 *
 * The container is the anchor for shell style scoping of the relocated panel. It copies the
 * `data-style-id` of the remote's nearest ancestor that carries one (the shell stamps this on the
 * element that wraps each remote), so the panel is styled through the same `@scope([data-style-id])`
 * as the remote's own portaled dialogs. When no ancestor carries a style id (e.g. the remote runs
 * outside the shell), the attribute is simply omitted — the standalone fallback. It always carries
 * the no-portal-layout-styles marker (the same key the portal dialog service stamps on its body
 * children), which marks it as a shell-style scope root.
 *
 * The container is shared so more than one remote (e.g. the column-group remote) can adopt the same
 * body-level pattern. Callers hold the returned element and must call {@link removeOverlayContainer}
 * with it when the owning component is destroyed.
 *
 * @param host the remote's host element (its `ngAfterViewInit` state), whose ancestor chain is
 * walked for the nearest `data-style-id`.
 * @returns the container element, appended to `document.body`.
 */
export function createOverlayContainer(host: HTMLElement): HTMLElement {
  const container = document.createElement('div')
  const styleId = nearestAncestorStyleId(host)
  if (styleId !== null) {
    container.dataset[dataStyleIdKey] = styleId
  }
  container.dataset[dataNoPortalLayoutStylesKey] = ''
  document.body.appendChild(container)
  return container
}

/** Detaches a previously created overlay container from the document. */
export function removeOverlayContainer(container: HTMLElement): void {
  container.remove()
}

/**
 * The `data-style-id` value of the nearest ancestor of `host` that carries one, or `null` when no
 * ancestor does. `host` itself is not considered (the remote element carries no scope id — the shell
 * stamps it on the element that wraps the remote).
 */
function nearestAncestorStyleId(host: HTMLElement): string | null {
  let ancestor = host.parentElement
  while (ancestor) {
    const styleId = ancestor.getAttribute(dataStyleIdAttribute)
    if (styleId !== null) {
      return styleId
    }
    ancestor = ancestor.parentElement
  }
  return null
}
