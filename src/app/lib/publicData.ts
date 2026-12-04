declare global {
  interface Window {
    /** Requests started by the boot script in index.html, before the app bundle loads. */
    __zayncoPrefetch?: Record<string, Promise<unknown> | undefined>;
  }
}

const requests = new Map<string, Promise<unknown>>();

function load(url: string) {
  return fetch(url).then((response) => {
    if (!response.ok) throw new Error(url + ' returned ' + response.status);
    return response.json() as Promise<unknown>;
  });
}

/**
 * Loads public JSON once per page load and shares the result between components, so the
 * navbar, footer, drawers and pages don't each request the same settings. A request the
 * index.html boot script already started is reused; a failed request is retried next call.
 */
export function fetchPublicJson<T>(url: string): Promise<T> {
  let request = requests.get(url);
  if (!request) {
    const prefetched = window.__zayncoPrefetch?.[url];
    if (prefetched) delete window.__zayncoPrefetch?.[url];
    request = (prefetched ? prefetched.catch(() => load(url)) : load(url)).catch((error) => {
      requests.delete(url);
      throw error;
    });
    requests.set(url, request);
  }
  return request as Promise<T>;
}
