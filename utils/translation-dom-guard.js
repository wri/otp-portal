// Browser translators (Chrome, Edge) swap the page's text nodes for their own <font> elements.
// React still holds the originals, so removing one, or inserting before one, threw NotFoundError
// and took the page down to the error screen (OTP-PORTAL-1A4). Skip the stale node instead.
// Osano wraps the same methods before we load; this wraps Osano's wrapper, so it runs first.
export function guardAgainstTranslatedDom(NodeClass = typeof Node === 'function' ? Node : undefined) {
  if (!NodeClass) return;

  const { removeChild, insertBefore } = NodeClass.prototype;

  NodeClass.prototype.removeChild = function guardedRemoveChild(child) {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child);
  };

  NodeClass.prototype.insertBefore = function guardedInsertBefore(node, reference) {
    // insert at the end rather than drop it, so the new content still shows
    if (reference && reference.parentNode !== this) return insertBefore.call(this, node, null);
    return insertBefore.call(this, node, reference);
  };
}
