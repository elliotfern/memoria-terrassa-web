import { transmissioDadesDB } from '../../../services/fetchData/transmissioDades';
import { fetchDataGet } from '../../../services/fetchData/fetchDataGet';
import { renderFormInputs } from '../../../services/fetchData/renderInputsForm';
import { getIsAdmin } from '../../../services/auth/getIsAdmin';

interface Fitxa {
  [key: string]: unknown;
  status: string;
  message: string;
  id: number;
  nom: number;
  cognoms: number;
  carrec: number;
}

interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

/** Espera a que exista un trix-editor vinculado a un input concreto y devuelve ese editor */
async function getTrixEditorForInput(
  inputId: string,
  timeoutMs = 2000
): Promise<HTMLTrixEditorElement> {
  const start = performance.now();
  while (performance.now() - start < timeoutMs) {
    const editor = document.querySelector(
      `trix-editor[input="${inputId}"]`
    ) as HTMLTrixEditorElement | null;

    if (editor && editor.editor) return editor;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(`Trix editor no inicializado para input="${inputId}"`);
}

/** Carga HTML en el editor Trix (y sincroniza el hidden input) de forma robusta */
async function setTrixHTML(inputId: string, html: string | undefined | null) {
  const safe = html ?? '';
  const hidden = document.getElementById(inputId) as HTMLInputElement | null;
  if (hidden) hidden.value = safe; // asegura el valor en el hidden

  try {
    const editorEl = await getTrixEditorForInput(inputId);

    editorEl.editor.loadHTML(safe);
  } catch {
    // Si no logramos coger el editor a tiempo, al menos queda el hidden con el valor
  }
}

export async function formJutgeInstructor(isUpdate: boolean, id?: number) {
  const isAdmin = await getIsAdmin();

  const divTitol = document.getElementById('titolForm') as HTMLDivElement;
  const btnForm = document.getElementById('btn') as HTMLButtonElement;
  const form = document.getElementById('jutgeForm');

  if (!divTitol || !btnForm || !form) return;

  if (id && isUpdate) {
    const response = await fetchDataGet<ApiResponse<Fitxa>>(
      `/api/processats/get/jutgesInstructors?id=${id}`
    );

    if (!response || !response.data) return;
    const data = response.data;

    divTitol.innerHTML = `<h2>Modificació Jutge instructor: ${data.nom} ${data.cognoms}</h2>`;

    renderFormInputs(data);

    if (isAdmin) {
      // Contenido de biografías (acepta camelCase o snake_case según venga)
      const biografia = (data.biografia as string) ?? (data.biografia as string) ?? '';

      // IDs de tus inputs (coinciden con tu HTML)
      const INPUT_CA = 'biografia';

      // Carga robusta en Trix (después de que Trix se haya inicializado)
      await setTrixHTML(INPUT_CA, biografia);

      // Re-selecciona form y botón (por si renderFormInputs reemplazó nodos)
      const biografiaForm = document.getElementById('biografia') as HTMLFormElement | null;
      if (!biografiaForm) return;
    }

    btnForm.textContent = 'Modificar dades';

    form.addEventListener('submit', function (event) {
      transmissioDadesDB(
        event,
        'PUT',
        'jutgeForm',
        `https://memoriaterrassa.cat/api/processats/aux/put/jutgesInstructors`
      );
    });
  } else {
    divTitol.innerHTML = `<h2>Alta d'un nou Jutge instructor</h2>`;
    btnForm.textContent = 'Inserir dades';

    form.addEventListener('submit', function (event) {
      transmissioDadesDB(
        event,
        'POST',
        'jutgeForm',
        `https://memoriaterrassa.cat/api/processats/aux/post/jutgesInstructors`,
        true
      );
    });
  }
}
