import { getPageType } from '../../../../services/url/splitUrl';
import { jutgeInstructor } from './jutgeInstructor';

const url = window.location.href;
const pageType = getPageType(url);

export function victimaris(lang: string) {
  if (pageType[2] === 'jutge') {
    const slug = pageType[1];
    jutgeInstructor(slug, lang);
  }
}
