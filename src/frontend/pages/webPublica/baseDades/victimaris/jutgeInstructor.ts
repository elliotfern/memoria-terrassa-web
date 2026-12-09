import { fetchDataGet } from '../../../../services/fetchData/fetchDataGet';
import { DEFAULT_LANG, isLang } from '../../../../services/i18n/i18n';

interface JutgeInstructor {
  id: number;
  nom: string;
  cognoms: string;
  carrec: string | null;
  biografia: string | null;
  slug: string;
}

interface ProcesJudicial {
  num_causa: string;
  processat: string;
  slug: string | null;
  consell_guerra_data: string | null;
}

interface JutgeInstructorData {
  jutge: JutgeInstructor;
  processos: ProcesJudicial[];
}

interface ApiResponse<T> {
  status: string;
  message: string;
  errors: unknown[];
  data: T;
}

interface Etiquetes {
  titol: string;
  llistat: string;
  causa: string;
  processat: string;
  data: string;
  senseProcessos: string;
  error: string;
}

const ETIQUETES: Record<string, Etiquetes> = {
  ca: {
    titol: 'Jutge instructor',
    llistat: 'Llistat de consells de guerra on participa',
    causa: 'Núm. causa',
    processat: 'Processat',
    data: 'Data procés',
    senseProcessos: 'No consten consells de guerra vinculats a aquest jutge instructor.',
    error: "No s'ha pogut carregar la informació del jutge instructor.",
  },
  es: {
    titol: 'Juez instructor',
    llistat: 'Listado de consejos de guerra en los que participa',
    causa: 'N.º causa',
    processat: 'Procesado',
    data: 'Fecha del proceso',
    senseProcessos: 'No constan consejos de guerra vinculados a este juez instructor.',
    error: 'No se ha podido cargar la información del juez instructor.',
  },
  en: {
    titol: 'Investigating judge',
    llistat: 'List of military trials in which he participated',
    causa: 'Case number',
    processat: 'Defendant',
    data: 'Trial date',
    senseProcessos: 'No military trials are recorded for this investigating judge.',
    error: 'Unable to load the investigating judge information.',
  },
  fr: {
    titol: 'Juge instructeur',
    llistat: 'Liste des conseils de guerre auxquels il a participé',
    causa: 'N° de dossier',
    processat: 'Personne jugée',
    data: 'Date du procès',
    senseProcessos: 'Aucun conseil de guerre associé à ce juge instructeur.',
    error: 'Impossible de charger les informations du juge instructeur.',
  },
  it: {
    titol: 'Giudice istruttore',
    llistat: 'Elenco dei consigli di guerra a cui ha partecipato',
    causa: 'N. causa',
    processat: 'Imputato',
    data: 'Data del processo',
    senseProcessos: 'Non risultano consigli di guerra associati a questo giudice istruttore.',
    error: 'Impossibile caricare le informazioni del giudice istruttore.',
  },
  pt: {
    titol: 'Juiz de instrução',
    llistat: 'Lista dos conselhos de guerra em que participou',
    causa: 'N.º do processo',
    processat: 'Arguido',
    data: 'Data do processo',
    senseProcessos: 'Não existem conselhos de guerra associados a este juiz instrutor.',
    error: 'Não foi possível carregar as informações do juiz instrutor.',
  },
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[char] ?? char;
  });
}

function formatData(data: string | null, lang: string): string {
  if (!data) return '-';

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);

  if (!match) return escapeHtml(data);

  const [, any, mes, dia] = match;

  const date = new Date(Number(any), Number(mes) - 1, Number(dia));

  return new Intl.DateTimeFormat(lang, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

function renderInfo(jutge: JutgeInstructor): string {
  const nom = `${jutge.nom} ${jutge.cognoms}`.trim();

  const carrec = jutge.carrec ? `<p class="mb-3">${escapeHtml(jutge.carrec)}</p>` : '';

  const biografia = jutge.biografia?.trim()
    ? `
            <div class="biografia-jutge mb-4">
                ${sanititzarBiografia(jutge.biografia)}
            </div>
        `
    : '';

  return `
        <div class="mb-4">
            <span class="badge mb-3"
                  style="background-color: #133b7c;">
                Jutge instructor
            </span>

            <h2 class="mb-2">${escapeHtml(nom)}</h2>

            ${carrec}
            ${biografia}
        </div>
    `;
}

function renderTaula(processos: ProcesJudicial[], labels: Etiquetes, lang: string): string {
  const contingut =
    processos.length > 0
      ? processos
          .map((proces) => {
            const processat = escapeHtml(proces.processat);
            const slug = proces.slug?.trim();

            const enllac = slug
              ? `<a href="https://memoriaterrassa.cat/fitxa/${encodeURIComponent(slug)}">${processat}</a>`
              : processat;

            return `
        <tr>
          <td>${escapeHtml(proces.num_causa)}</td>
          <td>${enllac}</td>
          <td>${formatData(proces.consell_guerra_data, lang)}</td>
        </tr>
      `;
          })
          .join('')
      : `
      <tr>
        <td colspan="3" class="text-center py-4">
          ${labels.senseProcessos}
        </td>
      </tr>
    `;

  return `
    <div class="mt-4">
      <h4 class="blau1 mb-4">
        ${labels.llistat}
      </h4>

      <div class="table-responsive">
        <table class="table table-striped table-hover align-middle">
          <thead>
            <tr>
              <th scope="col">${labels.causa}</th>
              <th scope="col">${labels.processat}</th>
              <th scope="col">${labels.data}</th>
            </tr>
          </thead>

          <tbody>
            ${contingut}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export async function jutgeInstructor(slug: string, lang: string): Promise<void> {
  const info = document.getElementById('info');
  const taulaVictimari = document.getElementById('taulaVictimari');

  if (!info || !taulaVictimari) return;

  const idioma = isLang(lang) ? lang : DEFAULT_LANG;
  const labels = ETIQUETES[idioma] ?? ETIQUETES.ca;

  if (!slug.trim()) {
    info.textContent = labels.error;
    return;
  }

  try {
    const response = await fetchDataGet<ApiResponse<JutgeInstructorData>>(
      `/api/processats/get/jutgeInstructorSlug?slug=${encodeURIComponent(slug)}`
    );

    if (!response || response.status !== 'success' || !response.data?.jutge) {
      info.textContent = labels.error;
      return;
    }

    const { jutge, processos } = response.data;

    info.innerHTML = renderInfo(jutge);

    taulaVictimari.innerHTML = renderTaula(
      Array.isArray(processos) ? processos : [],
      labels,
      idioma
    );
  } catch (error: unknown) {
    console.error('Error carregant la fitxa del jutge instructor:', error);

    info.textContent = labels.error;
  }
}

function sanititzarBiografia(html: string): string {
  const documentHtml = new DOMParser().parseFromString(html, 'text/html');

  documentHtml
    .querySelectorAll('script, style, iframe, object, embed, form')
    .forEach((element) => element.remove());

  documentHtml.body.querySelectorAll('*').forEach((element) => {
    [...element.attributes].forEach((attribute) => {
      const nom = attribute.name.toLowerCase();
      const valor = attribute.value.trim().toLowerCase();

      if (
        nom.startsWith('on') ||
        ((nom === 'href' || nom === 'src') && /^(javascript|vbscript|data):/.test(valor))
      ) {
        element.removeAttribute(attribute.name);
      }
    });
  });

  return documentHtml.body.innerHTML;
}
