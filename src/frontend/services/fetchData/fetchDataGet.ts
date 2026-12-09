import { fetchData } from '../api/api';

export async function fetchDataGet<T>(relativeUrl: string, noCache = false): Promise<T | null> {
  try {
    return await fetchData<T>(relativeUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      noCache,
    });
  } catch (error: unknown) {
    console.error('Error en fetchDataGet:', error);
    return null;
  }
}
