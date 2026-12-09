/** Removes everything a spec mounted into the jsdom document, keeping the document itself. */
export function resetDocumentBody(): void {
  document.body.replaceChildren()
}
