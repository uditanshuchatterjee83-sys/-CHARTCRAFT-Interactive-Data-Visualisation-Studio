import { toJpeg, toPng } from 'html-to-image';

export type ExportFormat = 'png' | 'jpeg';

function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || 'chartcraft-visualisation';
}

export async function exportChartElement(
  element: HTMLElement,
  format: ExportFormat,
  fileNameBase: string,
  backgroundColor: string
): Promise<void> {
  const safeBg = backgroundColor && backgroundColor !== 'transparent' ? backgroundColor : '#FFFFFF';
  const options = {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: safeBg,
    quality: 0.96,
    filter: (node: HTMLElement) => {
      if (node && node.dataset && node.dataset.exportIgnore === 'true') {
        return false;
      }
      return true;
    },
  };

  const dataUrl =
    format === 'png'
      ? await toPng(element, options)
      : await toJpeg(element, options);

  const link = document.createElement('a');
  const ext = format === 'png' ? 'png' : 'jpg';
  link.download = `${sanitizeFileName(fileNameBase)}.${ext}`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
