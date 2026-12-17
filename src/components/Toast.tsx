import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUI } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Appear } from './Appear';
import { Txt } from './Txt';

export function Toast() {
  const { toast } = useUI();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: insets.top + 8, alignItems: 'center', pointerEvents: 'none' }}>
      <Appear key={toast.id} y={-12} spring style={{ paddingHorizontal: 16, height: 40, borderRadius: 20, backgroundColor: color.paper, justifyContent: 'center' }}>
        <Txt style={{ fontFamily: font.bold, fontSize: 14, color: color.ink }}>{toast.text}</Txt>
      </Appear>
    </View>
  );
}
