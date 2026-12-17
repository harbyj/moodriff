import { router } from 'expo-router';

import { IconBookmark, IconChat, IconEyeOff, IconFlag, IconMute, IconSound } from './Icons';
import { Sheet, SheetRow } from './Sheet';
import { PEOPLE } from '@/data/mock';
import type { Chain, Conversation } from '@/data/types';
import { toast, uiStore, useUI } from '@/lib/ui';
import { color } from '@/theme/tokens';

/** The "more" menu on a chain: crew chat, sound, not interested, report. */
export function MoreSheet({ visible, onClose, chain, chat, following }: { visible: boolean; onClose: () => void; chain: Chain; chat?: Conversation; following?: boolean }) {
  const ui = useUI();
  const crew = new Set(chain.links.map((l) => l.author));
  const inCrew = crew.has('you');
  return (
    <Sheet visible={visible} onClose={onClose} title={chain.title.toUpperCase()}>
      <SheetRow
        icon={<IconBookmark size={20} c={color.paper} fill={following ? color.paper : 'none'} />}
        label={following ? 'Following this chain' : 'Follow this chain'}
        detail="Get told when someone catches it and when it finishes"
        onPress={() => {
          uiStore.toggleFollow(chain.id);
          onClose();
          toast(following ? 'Unfollowed' : 'Following. We’ll tell you when it moves');
        }}
      />
      <SheetRow
        icon={<IconChat size={20} c={color.paper} />}
        label="Crew chat"
        detail={`The ${crew.size} people who made links talk here. ${inCrew ? 'You are in the crew.' : 'Catch a link to join in.'}`}
        note={chat ? `${chat.messages.filter((m) => m.author !== 'system').length} MSGS` : undefined}
        disabled={!chat}
        onPress={() => {
          onClose();
          if (chat) router.push({ pathname: '/chat/[id]', params: { id: chat.id } });
        }}
      />
      <SheetRow
        icon={ui.muted ? <IconMute size={20} c={color.paper} /> : <IconSound size={20} c={color.paper} />}
        label={ui.muted ? 'Turn sound on' : 'Mute sound'}
        detail="For recorded clips, everywhere in the app"
        onPress={() => {
          uiStore.setMuted(!ui.muted);
          onClose();
        }}
      />
      <SheetRow
        icon={<IconEyeOff size={20} c={color.paper} />}
        label="Not interested"
        detail={`Hide this chain and show fewer like it from ${PEOPLE[chain.starter]?.name ?? 'them'}`}
        onPress={() => {
          uiStore.hide(chain.id);
          onClose();
          toast('Hidden. You will see fewer like this');
        }}
      />
      <SheetRow
        icon={<IconFlag size={20} c={color.blush} />}
        label="Report"
        detail="Tell us if a link breaks the rules. The crew is not told who reported."
        danger
        onPress={() => {
          onClose();
          toast('Thanks. A person will review it');
        }}
      />
    </Sheet>
  );
}
