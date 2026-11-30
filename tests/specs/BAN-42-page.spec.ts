import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { expect, test, vi } from 'vitest';

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => react.useState(initial === true ? false : initial),
  };
});

import Documents from '../../src/pages/Documents';

const renderPage = (url: string) =>
  renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [url] }, createElement(Documents)));

test('la pagina applica i parametri combinati e presenta il riepilogo', () => {
  const html = renderPage('/documenti?esito=failed&search=000108');
  expect(html).toContain('Filtri attivi: Esito KO AND Ricerca &#x27;000108&#x27;');
  expect(html).toContain('DOC-2025-000108');
  expect(html).not.toContain('DOC-2025-000111');
  expect(html).toContain('maxLength="255"');
  expect(html).toContain('/documenti/DOC-2025-000108?esito=failed&amp;search=000108');
});

test('la pagina mostra gli errori e il messaggio di risultato vuoto', () => {
  expect(renderPage('/documenti?esito=invalid')).toContain('Valore filtro esito non consentito');
  expect(renderPage('/documenti?esito=failed&search=+++')).toContain('Inserire una stringa di ricerca valida');
  expect(renderPage('/documenti?esito=warning&search=inesistente')).toContain('Nessun documento corrisponde ai criteri inseriti');
});
