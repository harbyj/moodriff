import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUI } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Appear } from './Appear';
import { Glass } from './Glass';
import { Txt } from './Txt';

export function Toast() {
  const color = useColors();
  const { toast } = useUI();
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: insets.top + 8, alignItems: 'center', pointerEvents: 'none' }}>
      <Appear key={toast.id} y={-12} spring>
        <Glass radius={22} intensity={50} style={{ paddingHorizontal: 18, height: 44, justifyContent: 'center' }}>
          <Txt style={{ fontFamily: font.heavy, fontSize: 14, color: color.paper }}>{toast.text}</Txt>
        </Glass>
      </Appear>
    </View>
  );
}
