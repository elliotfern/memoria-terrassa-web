import { formatDatesForm } from '../../../services/formatDates/dates';
import { DetingutProcesat } from '../../../types/DetingutProcesat';
import { DEFAULT_LANG, isLang, t } from '../../../services/i18n/i18n';
import { valorTextDesconegut } from '../../../services/formatDates/valorTextDesconegut';
import { LABELS_JUD } from '../../../services/i18n/fitxaRepresaliatRepressio/label-tab6-detingut';

type PersonaRelacionada = {
  id: number | string;
  nom?: string | null;
  cognoms?: string | null;
  carrec?: string | null;
  slug?: string | null;
};

type CategoriaPersona =
  | 'jutgeInstructor'
  | 'defensor'
  | 'fiscal'
  | 'ponent'
  | 'tribunalVocal'
  | 'testimoniAcusacio'
  | 'secretariInstructor'
  | 'presidentTribunal';

const RUTES_PERSONES: Partial<
  Record<CategoriaPersona, (persona: PersonaRelacionada) => string | null>
> = {
  jutgeInstructor: (persona) =>
    persona.slug
      ? `https://memoriaterrassa.cat/victimaris/jutge/${encodeURIComponent(persona.slug)}`
      : null,
};

const PDF_BASE_URL = 'https://media.memoriaterrassa.cat/assets_represaliats/img/';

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

/**
 * Sanititza el contingut HTML del resum.
 * Conserva les etiquetes de format permeses i elimina
 * atributs, scripts i continguts potencialment perillosos.
 */
function sanitizeHtml(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return escapeHtml(html);
  }

  const allowedTags = new Set([
    'p',
    'br',
    'strong',
    'b',
    'em',
    'i',
    'u',
    'ul',
    'ol',
    'li',
    'a',
    'span',
    'div',
    'h2',
    'h3',
    'h4',
    'h5',
    'blockquote',
    'sup',
    'sub',
  ]);

  const forbiddenTags = new Set([
    'script',
    'style',
    'iframe',
    'object',
    'embed',
    'svg',
    'math',
    'template',
    'noscript',
  ]);

  const document = new DOMParser().parseFromString(html, 'text/html');

  function sanitizeNode(node: Node): string {
    // Text
    if (node.nodeType === 3) {
      return escapeHtml(node.textContent ?? '');
    }

    // Ignorar nodes que no siguin elements
    if (node.nodeType !== 1) {
      return '';
    }

    const element = node as Element;
    const tag = element.tagName.toLowerCase();

    // Eliminar completament les etiquetes perilloses
    if (forbiddenTags.has(tag)) {
      return '';
    }

    const children = Array.from(element.childNodes).map(sanitizeNode).join('');

    // Etiquetes no permeses: conservar només el contingut
    if (!allowedTags.has(tag)) {
      return children;
    }

    // Enllaços: permetre únicament protocols segurs
    if (tag === 'a') {
      const href = element.getAttribute('href')?.trim() ?? '';

      if (!href) {
        return children;
      }

      try {
        const url = new URL(href, 'https://memoriaterrassa.cat');

        if (!['http:', 'https:', 'mailto:'].includes(url.protocol)) {
          return children;
        }

        return `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">${children}</a>`;
      } catch {
        return children;
      }
    }

    if (tag === 'br') {
      return '<br>';
    }

    // No conservar atributs HTML procedents de la base de dades
    return `<${tag}>${children}</${tag}>`;
  }

  return Array.from(document.body.childNodes).map(sanitizeNode).join('');
}

function renderPersones(list?: PersonaRelacionada[] | null, categoria?: CategoriaPersona): string {
  if (!Array.isArray(list) || list.length === 0) return '-';

  const crearRuta = categoria ? RUTES_PERSONES[categoria] : undefined;

  return list
    .map((persona) => {
      const nom = `${persona.nom ?? ''} ${persona.cognoms ?? ''}`.trim();
      const text = escapeHtml(nom);
      const carrec = persona.carrec ? ` (${escapeHtml(persona.carrec)})` : '';

      // Sense slug, mostrar únicament text.
      if (!persona.slug?.trim() || !crearRuta) {
        return `${text}${carrec}`;
      }

      const ruta = crearRuta(persona);

      if (!ruta) {
        return `${text}${carrec}`;
      }

      return `<a href="${escapeHtml(ruta)}">${text}</a>${carrec}`;
    })
    .join('; ');
}

function renderFitxaProcessat(dada: DetingutProcesat, lang: string): string {
  const l = isLang(lang) ? lang : DEFAULT_LANG;

  // Detenció
  const dataDetencio = valorTextDesconegut(
    dada.data_detencio?.trim() ? formatDatesForm(dada.data_detencio) : null,
    4,
    l
  );

  const llocDetencio = valorTextDesconegut(dada.lloc_detencio, 1, l);

  // Procés bàsic
  const tipusProcediment = valorTextDesconegut(dada.tipus_procediment, 2, l);
  const tipusJudici = valorTextDesconegut(dada.tipus_judici, 2, l);
  const numCausa = valorTextDesconegut(dada.num_causa, 2, l);

  const anyDetingut =
    dada.anyDetingut && dada.anyDetingut.trim() !== ''
      ? `${dada.anyDetingut} ${t(LABELS_JUD, 'years', l)}`
      : valorTextDesconegut(null, 2, l);

  const anyInici = valorTextDesconegut(dada.any_inicial, 2, l);
  const anyFinal = valorTextDesconegut(dada.any_final, 2, l);

  const dataInici = valorTextDesconegut(
    dada.data_inici_proces?.trim() ? formatDatesForm(dada.data_inici_proces) : null,
    4,
    l
  );

  const dataSentencia = valorTextDesconegut(
    dada.sentencia_data?.trim() ? formatDatesForm(dada.sentencia_data) : null,
    4,
    l
  );

  // Resolució
  const sentencia = valorTextDesconegut(dada.sentencia, 5, l);
  const pena = valorTextDesconegut(dada.pena, 5, l);
  const commutacio = dada.commutacio?.trim() ? dada.commutacio : '-';

  // Detall
  const jutjat = valorTextDesconegut(dada.jutjat, 2, l);

  const defensor = renderPersones(dada.defensors);
  const fiscal = renderPersones(dada.fiscals);
  const ponent = renderPersones(dada.ponents);
  const tribunalVocals = renderPersones(dada.tribunals_vocals);
  const testimoniAcusacio = renderPersones(dada.testimonis_acusacions);
  const jutgeInstructor = renderPersones(dada.jutges_instructors, 'jutgeInstructor');
  const secretariInstructor = renderPersones(dada.secretaris_instructors);
  const presidentTribunal = renderPersones(dada.presidents_tribunal);

  const consellGuerraData = valorTextDesconegut(
    dada.consell_guerra_data?.trim() ? formatDatesForm(dada.consell_guerra_data) : null,
    4,
    l
  );

  const llocConsellGuerra = valorTextDesconegut(dada.lloc_consell_guerra, 2, l);
  const acusacio = valorTextDesconegut(dada.acusacio, 5, l);
  const acusacio2 = valorTextDesconegut(dada.acusacio_2, 5, l);
  const observacions = valorTextDesconegut(dada.observacions, 1, l);

  // Dades tècniques
  const persona_data_digitalitzacio = formatDatesForm(dada.persona_data_digitalitzacio);
  const persona_digitalitzador = valorTextDesconegut(dada.persona_digitalitzador, 5);
  const persona_introductor = valorTextDesconegut(dada.persona_introductor, 5, l);

  // Resum i PDF
  const resum = dada.resum?.trim() ?? '';
  const resumHtml = resum ? sanitizeHtml(resum) : '';

  const pdfFile = dada.pdf_url?.trim() ?? '';

  const pdfHref =
    pdfFile && !/[\\/]/.test(pdfFile) && /\.pdf$/i.test(pdfFile)
      ? `${PDF_BASE_URL}${encodeURIComponent(pdfFile)}`
      : '';

  return `
    <section class="negreta raleway mb-5">

      <h4 class="blau1 mb-4">
        Referència consell de guerra núm. causa ${numCausa}:
      </h4>

      <div style="margin-top:25px">
        <h5><span class="negreta blau1">${t(LABELS_JUD, 's1_title', l)}</span></h5>
        <p><span class="marro2">${t(LABELS_JUD, 'arrestDate', l)} </span><span class="blau1">${dataDetencio}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'arrestPlace', l)}</span> <span class="blau1">${llocDetencio}</span></p>
      </div>

      <div style="margin-top:45px">
        <h5><span class="negreta blau1">${t(LABELS_JUD, 's2_title', l)}</span></h5>
        <p><span class="marro2">${t(LABELS_JUD, 'procedureType', l)} </span><span class="blau1">${tipusProcediment}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'trialType', l)}</span> <span class="blau1">${tipusJudici}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'caseNumber', l)}</span> <span class="blau1">${numCausa}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'ageAtArrest', l)}</span> <span class="blau1">${anyDetingut}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'startYear', l)} </span><span class="blau1">${anyInici}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'endYear', l)} </span><span class="blau1">${anyFinal}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'processStartDate', l)} </span><span class="blau1">${dataInici}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'sentenceDate', l)} </span><span class="blau1">${dataSentencia}</span></p>
      </div>

      <div style="margin-top:45px">
        <h5><span class="negreta blau1">${t(LABELS_JUD, 's3_title', l)}</span></h5>
        <p><span class="marro2">${t(LABELS_JUD, 'sentence', l)} </span><span class="blau1">${sentencia}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'penalty', l)} </span><span class="blau1">${pena}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'commutation', l)} </span><span class="blau1">${commutacio}</span></p>
      </div>

      <div style="margin-top:45px">
        <h5><span class="negreta blau1">${t(LABELS_JUD, 's4_title', l)}</span></h5>
        <p><span class="marro2">${t(LABELS_JUD, 'court', l)} </span><span class="blau1">${jutjat}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'investigatingJudge', l)} </span><span class="blau1">${jutgeInstructor}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'investigatingSecretary', l)}</span> <span class="blau1">${secretariInstructor}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'hearingDate', l)}</span> <span class="blau1">${consellGuerraData}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'hearingCity', l)}</span> <span class="blau1">${llocConsellGuerra}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'courtPresident', l)}</span> <span class="blau1">${presidentTribunal}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'defenseCounsel', l)}</span> <span class="blau1">${defensor}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'prosecutor', l)}</span> <span class="blau1">${fiscal}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'reportingJudge', l)}</span> <span class="blau1">${ponent}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'courtMembers', l)}</span> <span class="blau1">${tribunalVocals}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'charge', l)}</span> <span class="blau1">${acusacio}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'charge2', l)}</span> <span class="blau1">${acusacio2}</span></p>
        <p><span class="marro2">${t(LABELS_JUD, 'chargeWitness', l)}</span> <span class="blau1">${testimoniAcusacio}</span></p>
      </div>

      <div style="margin-top:45px">

        <h5>
          <span class="negreta blau1">${t(LABELS_JUD, 's5_title', l)}</span>
        </h5>

        <p>
          <span class="marro2">${t(LABELS_JUD, 'observations', l)}</span>
          <span class="blau1">${observacions}</span>
        </p>

        ${
          resumHtml
            ? `
              <div style="margin-top:25px">

               <h5>
                  <span class="negreta blau1">${t(LABELS_JUD, 's7_title', l)}</span>
                </h5>

                  <div class="blau1">
                  ${resumHtml}
                </div>

              </div>
            `
            : ''
        }

        ${
          pdfHref
            ? `
              <div style="margin-top:25px">

                <a
                  href="${escapeHtml(pdfHref)}"
                  class="btn btn-danger"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="${t(LABELS_JUD, 'downloadPdf', l)}"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    style="vertical-align:middle; margin-right:6px"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <path d="M14 2v6h6"/>
                    <path d="M8 15h2a1.5 1.5 0 0 1 0 3H8v-6"/>
                    <path d="M14 12v6h1a3 3 0 0 0 0-6h-1"/>
                  </svg>

                  ${t(LABELS_JUD, 'downloadPdf', l)}
                </a>

              </div>
            `
            : ''
        }

      </div>

      <div style="margin-top:45px; background-color:#c2af96; color:black; padding:20px; border-radius:5px;">

        <h5 style="color:black; font-weight:600; margin-bottom:12px;">
          ${t(LABELS_JUD, 's6_title', l)}
        </h5>

        <div style="margin-bottom:4px;">
          <span style="color:#514333; font-weight:500;">${t(LABELS_JUD, 'persona_digitalitzadcor', l)}</span>
          <span>${persona_digitalitzador}</span>
        </div>

        <div style="margin-bottom:4px;">
          <span style="color:#514333; font-weight:500;">${t(LABELS_JUD, 'persona_data', l)}</span>
          <span>${persona_data_digitalitzacio}</span>
        </div>

        <div style="margin-bottom:4px;">
          <span style="color:#514333; font-weight:500;">${t(LABELS_JUD, 'persona_introductor', l)}</span>
          <span>${persona_introductor}</span>
        </div>

        <div>
          <span style="color:#514333; font-weight:500;">${t(LABELS_JUD, 'arxiu', l)}</span>
          <span>${t(LABELS_JUD, 'arxiu_consell', l)}</span>
        </div>

      </div>

    </section>
  `;
}

export function tab6Detingut(dades: DetingutProcesat[], htmlContent: string, lang: string): string {
  if (!Array.isArray(dades) || dades.length === 0) {
    return htmlContent;
  }

  const contingut = dades.map((dada) => renderFitxaProcessat(dada, lang)).join('');

  return `${htmlContent}${contingut}`;
}
