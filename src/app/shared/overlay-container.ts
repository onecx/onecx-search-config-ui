import { dataNoPortalLayoutStylesKey, dataStyleIdAttribute, dataStyleIdKey } from '@onecx/angular-utils'

/**
 * Creates an unpositioned, body-level container that a remote appends its PrimeNG overlay panels to
 * instead of the clipping component element. The panel is no longer rendered inside (and clipped by)
 * the remote's `<p-select>`; it is appended directly under `document.body`, so the page header can
 * no longer clip it.
 *
 * The container is the anchor for shell style scoping of the relocated panel. It copies the
 * `data-style-id` of the remote host, or its nearest ancestor when the host has none, so the panel is
 * styled through the same `@scope([data-style-id])` as the remote's own portaled dialogs. When neither
 * the host nor an ancestor carries a style id, the attribute is omitted. It always carries
 * the no-portal-layout-styles marker (the same key the portal dialog service stamps on its body
 * children), which marks it as a shell-style scope root.
 *
 * The container is shared so more than one remote (e.g. the column-group remote) can adopt the same
 * body-level pattern. Callers hold the returned element and must call {@link removeOverlayContainer}
 * with it when the owning component is destroyed.
 *
 * @param host the remote's host element, where the shell normally sets `data-style-id`.
 * @returns the container element, appended to `document.body`.
 */
export function createOverlayContainer(host: HTMLElement): HTMLElement {
  const container = document.createElement('div')
  const styleId = nearestStyleId(host)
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
 * The host's `data-style-id`, or the nearest ancestor's when the host has none.
 */
function nearestStyleId(host: HTMLElement): string | null {
  let ancestor: HTMLElement | null = host
  while (ancestor) {
    const styleId = ancestor.getAttribute(dataStyleIdAttribute)
    if (styleId !== null) {
      return styleId
    }
    ancestor = ancestor.parentElement
  }
  return null
}
