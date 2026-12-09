import { getPageType } from '../../../../services/url/splitUrl';
import { jutgeInstructor } from './jutgeInstructor';

const url = window.location.href;
const pageType = getPageType(url);

export function victimaris(lang: string): void {
  if (pageType[0] === 'victimaris' && pageType[1] === 'jutge') {
    const slug = pageType[2];

    void jutgeInstructor(slug, lang);
  }
}
