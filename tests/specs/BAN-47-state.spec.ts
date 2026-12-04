import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, type ChangeEvent } from 'react';

const hooks = vi.hoisted(() => ({ values: [] as unknown[], index: 0, focus: vi.fn() }));
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => {
      const index = hooks.index++;
      if (!(index in hooks.values)) hooks.values[index] = initial;
      return [hooks.values[index], (value: unknown) => { hooks.values[index] = value; }];
    },
    useRef: () => ({ current: { focus: hooks.focus } }),
  };
});

import ManualOutcome, { MotivationFields } from '../../src/components/ManualOutcome';

function renderOutcome() {
  hooks.index = 0;
  const root = ManualOutcome({ initialOutcome: 'failed' });
  const [badge, selector, dialog] = root.props.children;
  const select = selector.props.children[1];
  const content = dialog.props.children.props.children[1];
  const fields = content.props.children[2];
  return { badge, select, dialog, content, fields };
}

describe('BAN-47 gestione della modifica manuale', () => {
  beforeEach(() => { hooks.values = []; hooks.index = 0; hooks.focus.mockClear(); });

  it('mantiene la scelta in sospeso, valida e conferma solo dati validi', () => {
    let view = renderOutcome();
    expect(view.badge.props.esito).toBe('failed');
    view.select.props.onChange({ target: { value: 'failed' } } as ChangeEvent<HTMLSelectElement>);
    expect(renderOutcome().dialog.props.open).toBe(false);
    view.select.props.onChange({ target: { value: 'ok' } } as ChangeEvent<HTMLSelectElement>);
    view = renderOutcome();
    expect(view.dialog.props.open).toBe(true);
    expect(view.badge.props.esito).toBe('failed');
    view.fields.props.onSave();
    view = renderOutcome();
    expect(view.fields.props.errors.reason).toBe('Selezionare un motivo predefinito');
    view.fields.props.onReasonChange('Errore Tecnico');
    view.fields.props.onTextChange('  ');
    view = renderOutcome();
    view.fields.props.onSave();
    view = renderOutcome();
    expect(view.fields.props.errors.text).toBe('Il testo libero non può contenere solo spazi vuoti');
    expect(view.badge.props.esito).toBe('failed');
    view.fields.props.onTextChange('Testo valido');
    view = renderOutcome();
    view.fields.props.onSave();
    view = renderOutcome();
    expect(view.dialog.props.open).toBe(false);
    expect(view.badge.props.esito).toBe('ok');
    expect(view.fields.props.reason).toBe('');
    expect(view.fields.props.text).toBe('');
    expect(view.fields.props.errors).toEqual({});
  });

  it('annulla, ripristina il focus e non applica la scelta', () => {
    let view = renderOutcome();
    view.select.props.onChange({ target: { value: 'ok' } } as ChangeEvent<HTMLSelectElement>);
    view = renderOutcome();
    view.fields.props.onReasonChange('Errore Tecnico');
    view.dialog.props.onOpenChange(true);
    expect(renderOutcome().dialog.props.open).toBe(true);
    view.dialog.props.onOpenChange(false);
    view = renderOutcome();
    expect(view.dialog.props.open).toBe(false);
    expect(view.badge.props.esito).toBe('failed');
    expect(view.fields.props.reason).toBe('');
    const preventDefault = vi.fn();
    view.content.props.onCloseAutoFocus({ preventDefault });
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(hooks.focus).toHaveBeenCalledOnce();
  });

  it('collega errori e modifiche ai campi', () => {
    const onReasonChange = vi.fn();
    const onTextChange = vi.fn();
    const props = {
      reason: '', text: '', errors: { reason: 'Motivo richiesto', text: 'Testo non valido' },
      onReasonChange, onTextChange, onSave: vi.fn(), onCancel: vi.fn(),
    };
    const html = renderToStaticMarkup(createElement(MotivationFields, props));
    expect(html).toContain('aria-describedby="motivation-reason-error"');
    expect(html).toContain('aria-describedby="motivation-text-error"');
    expect(html.match(/role="alert"/g)).toHaveLength(2);
    const fields = MotivationFields(props);
    fields.props.children[0].props.children[1].props.onChange({ target: { value: 'Errore Tecnico' } });
    fields.props.children[1].props.children[1].props.onChange({ target: { value: 'testo' } });
    expect(onReasonChange).toHaveBeenCalledWith('Errore Tecnico');
    expect(onTextChange).toHaveBeenCalledWith('testo');
  });
});
