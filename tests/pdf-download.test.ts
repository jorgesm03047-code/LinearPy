// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import type { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { DEFAULTS, reportExerciseState } from '../src/core/exercise';
import { buildHash, parseHash } from '../src/core/share';
import QRCode from 'qrcode';
import { exportExercisePdf } from '../src/components/export/exportPdf';

const state = vi.hoisted(() => ({ pdf: null as jsPDF | null }));
vi.mock('jspdf', async (loadOriginal) => {
  const original = await loadOriginal<typeof import('jspdf')>();
  return {
    jsPDF: function (...args: ConstructorParameters<typeof original.jsPDF>) {
      const pdf = new original.jsPDF(...args);
      state.pdf = pdf;
      return pdf;
    },
  };
});
vi.mock('html2canvas', () => ({ default: vi.fn() }));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});
function fixture() {
  document.body.innerHTML =
    '<div><h1>Matrices</h1><div class="workbench-shell"><aside class="editor-panel"><h2>Matriz A</h2></aside><div class="results-column"><section class="result-panel"><p>Resultado exacto</p></section></div></div></div>';
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  });
  return document.querySelector<HTMLElement>('.workbench-shell')!;
}

it('genera un PDF A4 con metadatos, enlace al ejercicio y descarga, y limpia el documento temporal', async () => {
  const workbench = fixture();
  const procedure = document.createElement('section');
  procedure.className = 'procedure';
  procedure.dataset.pdfSteps = JSON.stringify([
    {
      title: 'Matriz de cofactores',
      math: ['C = \\begin{pmatrix}-8&4&1\\\\6&-3&-3\\\\7&-8&-2\\end{pmatrix}'],
    },
  ]);
  workbench.querySelector('.results-column')!.append(procedure);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 680,
    height: 50,
    x: 0,
    y: 0,
    top: 0,
    right: 680,
    bottom: 50,
    left: 0,
    toJSON: () => ({}),
  });
  const pathConstructor = vi.fn(function (path: string) {
    return { path };
  });
  vi.stubGlobal('Path2D', pathConstructor);
  const paint = { save: vi.fn(), setTransform: vi.fn(), fill: vi.fn(), restore: vi.fn() };
  vi.mocked(html2canvas).mockImplementation(async (block, options) => {
    const delimiters = [...block.querySelectorAll<SVGSVGElement>('.delimsizing svg')];
    delimiters.forEach((svg, index) => {
      expect(options?.ignoreElements?.(svg)).toBe(true);
      svg.getBoundingClientRect = () => new DOMRect(18 + index * 100, 4, 14, 57.6);
    });
    const canvas = document.createElement('canvas');
    canvas.getContext = vi.fn(() => paint) as unknown as typeof canvas.getContext;
    canvas.width = 680;
    canvas.height = 50;
    canvas.toDataURL = () =>
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC';
    return canvas;
  });
  const progress: number[] = [];
  const pdfState = reportExerciseState('matrices', {
    ...DEFAULTS,
    matrices: {
      ...DEFAULTS.matrices,
      tab: 'sel',
      selGrid: [
        ['1', '1', '9'],
        ['2', '2', '18'],
      ],
    },
  });
  const hash = buildHash('matrices', pdfState);
  const url = `https://linearpy.jorgesm03047.workers.dev/${hash}`;
  const qr = vi.spyOn(QRCode, 'create');
  const file = await exportExercisePdf(workbench, (percent) => progress.push(percent), url);
  expect(file.filename).toMatch(/^linearpy-matrices-\d{4}-\d{2}-\d{2}\.pdf$/);
  expect(file.blob.type).toBe('application/pdf');
  expect(file.blob.size).toBeGreaterThan(500);
  expect(state.pdf!.internal.pageSize.getWidth()).toBeCloseTo(210, 1);
  expect(state.pdf!.internal.pageSize.getHeight()).toBeCloseTo(297, 1);
  const bytes = new TextDecoder().decode(state.pdf!.output('arraybuffer'));
  expect(bytes).toMatch(/^%PDF-/);
  expect(bytes).toContain('/Subtype /Link');
  expect(bytes).toContain(url);
  expect(bytes).toContain('Escanea el QR');
  expect(pathConstructor).toHaveBeenCalledTimes(2);
  expect(paint.setTransform).toHaveBeenNthCalledWith(1, 0.032, 0, 0, 0.032, 36, 8);
  expect(paint.setTransform).toHaveBeenNthCalledWith(2, 0.032, 0, 0, 0.032, 236, 8);
  expect(paint.fill).toHaveBeenCalledTimes(2);
  expect(qr).toHaveBeenCalledWith(url, { errorCorrectionLevel: 'M' });
  expect(parseHash(hash).data).toEqual(JSON.parse(JSON.stringify(pdfState)));
  expect(progress[progress.length - 1]).toBe(100);
  expect(document.querySelector('.pdf-report')).toBeNull();
});

it('elimina el documento temporal si falla el renderizado, permitiendo volver a exportar', async () => {
  vi.mocked(html2canvas).mockRejectedValueOnce(new Error('Error de captura'));
  await expect(exportExercisePdf(fixture())).rejects.toThrow('Error de captura');
  expect(document.querySelector('.pdf-report')).toBeNull();
});

it('conserva una matriz grande en un QR y elimina espacios que no cambian su valor', () => {
  const padded = `7${'\u3000'.repeat(31)}`;
  const grid = Array.from({ length: 5 }, () => Array<string>(5).fill(padded));
  const target = grid.map(() => [padded]);
  const snapshot = reportExerciseState('transformaciones', {
    ...DEFAULTS,
    transformaciones: {
      ...DEFAULTS.transformaciones,
      tab: 'imagen',
      imageMatrix: { grid, target },
    },
  });
  const hash = buildHash('transformaciones', snapshot);
  const restored = parseHash(hash);
  expect(restored.invalid).toBe(false);
  expect(restored.data).toMatchObject({
    imageMatrix: { grid: grid.map((row) => row.map(() => '7')), target: target.map(() => ['7']) },
  });
  expect(() => QRCode.create(`https://linearpy.jorgesm03047.workers.dev/${hash}`)).not.toThrow();
});
