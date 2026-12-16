import { dataNoPortalLayoutStylesKey, dataStyleIdAttribute, dataStyleIdKey } from '@onecx/angular-utils'

/**
 * Creates an unpositioned, body-level container that a remote appends its PrimeNG overlay panels to
 * instead of the clipping component element. The panel is no longer rendered inside (and clipped by)
 * the remote's `<p-select>`; it is appended directly under `document.body`, so the page header can
 * no longer clip it.
 *
 * The container is the anchor for shell style scoping of the relocated panel. It copies the
 * `data-style-id` from the remote's host element itself (where the shell stamps it on the remote
 * web component) or, as a fallback, from the nearest ancestor that carries one, so the panel is
 * styled through the same `@scope([data-style-id])` as the remote's own portaled dialogs. When
 * neither the host nor any ancestor carries a style id (e.g. the remote runs outside the shell),
 * the attribute is simply omitted — the standalone fallback. It always carries the
 * no-portal-layout-styles marker (the same key the portal dialog service stamps on its body
 * children), which marks it as a shell-style scope root.
 *
 * The container is shared so more than one remote (e.g. the column-group remote) can adopt the same
 * body-level pattern. Callers hold the returned element and must call {@link removeOverlayContainer}
 * with it when the owning component is destroyed.
 *
 * @param host the remote's host element (its `ngAfterViewInit` state), checked first for
 * `data-style-id` before walking its ancestor chain.
 * @returns the container element, appended to `document.body`.
 */
export function createOverlayContainer(host: HTMLElement): HTMLElement {
  const container = document.createElement('div')
  const styleId = resolveStyleId(host)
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
 * The `data-style-id` value on `host` itself or its nearest ancestor that carries one, or `null`
 * when none does. Checking `host` first is required in OneCX Shell because the shell stamps
 * `data-style-id` directly on the remote web component element while outer host-page elements carry
 * their own `data-style-id`.
 */
function resolveStyleId(host: HTMLElement): string | null {
  return host.closest(`[${dataStyleIdAttribute}]`)?.getAttribute(dataStyleIdAttribute) ?? null
}
