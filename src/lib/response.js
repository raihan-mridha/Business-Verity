/**
 * Return a JSON response with baseline security and no-store caching headers.
 * @param {unknown} data
 * @param {number} [status=200]
 * @param {Record<string, string>} [extraHeaders={}]
 * @returns {Response}
 */
export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}
