import QRCode from 'qrcode/lib/core/qrcode';
import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

/** A QR code drawn with react-native-svg (no native module). */
export function QR({ value, size = 220, fg = '#151419', bg = '#F7F7F8' }: { value: string; size?: number; fg?: string; bg?: string }) {
  const { d, n } = useMemo(() => {
    const q = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const n = q.modules.size;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules.get(x, y)) d += `M${x} ${y}h1v1h-1z`;
    return { d, n };
  }, [value]);
  return (
    <Svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`}>
      <Rect x={-2} y={-2} width={n + 4} height={n + 4} fill={bg} />
      <Path d={d} fill={fg} />
    </Svg>
  );
}
