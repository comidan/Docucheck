import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import DocumentDetail from '../../src/pages/DocumentDetail';

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => initial === true ? [false, vi.fn()] : react.useState(initial),
  };
});

it('mostra il selettore con esito iniziale nel dettaglio del documento', () => {
  const html = renderToStaticMarkup(createElement(
    MemoryRouter, { initialEntries: ['/documenti/DOC-2025-000119'] },
    createElement(Routes, null,
      createElement(Route, { path: '/documenti/:id', element: createElement(DocumentDetail) })),
  ));
  expect(html).toContain('Modifica esito documento');
  expect(html).toContain('<option value="failed" selected="">KO (Non Conforme)</option>');
  expect(html).toContain('Non Conforme');
  expect(html).not.toContain('Motivazione della modifica');
});
