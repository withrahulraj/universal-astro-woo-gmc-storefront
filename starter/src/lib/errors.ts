/** The store behind this site did not answer. Pages turn this into a 503, never into "no products" or a 404. */
export class UpstreamError extends Error {}
