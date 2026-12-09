export interface FetchDataOptions extends RequestInit {
  noCache?: boolean;
}

export async function fetchData<T>(url: string, init?: FetchDataOptions): Promise<T> {
  const { noCache = false, ...requestInit } = init ?? {};

  const requestUrl = noCache ? `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}` : url;

  const headers = new Headers(requestInit.headers);

  if (noCache) {
    headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    headers.set('Pragma', 'no-cache');
  }

  const response = await fetch(requestUrl, {
    ...requestInit,
    ...(noCache
      ? {
          cache: 'no-store' as RequestCache,
          headers,
        }
      : {}),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}
