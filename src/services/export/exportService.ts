import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export async function exportTextFile(
  filename: string,
  content: string,
  mimeType = 'text/csv'
): Promise<{ ok: boolean; message: string }> {
  try {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return { ok: true, message: `Downloaded ${filename}.` };
    }

    const baseDir = (FileSystem as unknown as { cacheDirectory?: string }).cacheDirectory ?? '';
    const fileUri = `${baseDir}${filename}`;
    await (FileSystem as unknown as { writeAsStringAsync: (u: string, c: string) => Promise<void> }).writeAsStringAsync(
      fileUri,
      content
    );
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, { mimeType, dialogTitle: `Export ${filename}` });
      return { ok: true, message: `Shared ${filename}.` };
    }
    return { ok: true, message: `Saved locally to ${filename}.` };
  } catch {
    return { ok: false, message: 'Export failed on this platform.' };
  }
}
