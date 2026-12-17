import { router } from 'expo-router';

import { IconBookmark, IconChat, IconEdit, IconEyeOff, IconFlag, IconLock, IconMute, IconQR, IconSound } from './Icons';
import { extras } from '@/lib/extras';
import { Sheet, SheetRow } from './Sheet';
import { PEOPLE } from '@/data/mock';
import type { Chain, Conversation } from '@/data/types';
import { toast, uiStore, useUI } from '@/lib/ui';
import { color } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** The "more" menu on a chain: crew chat, sound, not interested, report. */
export function MoreSheet({ visible, onClose, chain, chat, following }: { visible: boolean; onClose: () => void; chain: Chain; chat?: Conversation; following?: boolean }) {
  const color = useColors();
  const ui = useUI();
  const crew = new Set(chain.links.map((l) => l.author));
  const inCrew = crew.has('you');
  return (
    <Sheet visible={visible} onClose={onClose} title={chain.title.toUpperCase()}>
      {chain.starter === 'you' ? (
        <SheetRow
          icon={<IconEdit size={20} c={color.paper} />}
          label="Manage your chain"
          detail="Close it, set remix rules, pick The Cut, remove links"
          onPress={() => {
            onClose();
            router.push({ pathname: '/manage/[id]', params: { id: chain.id } });
          }}
        />
      ) : null}
      <SheetRow
        icon={<IconQR size={20} c={color.paper} />}
        label="Invite with a code"
        detail="A link and QR code that opens this chain at its open slot"
        onPress={() => {
          onClose();
          router.push({ pathname: '/invite/[id]', params: { id: chain.id } });
        }}
      />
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
      {chain.starter !== 'you' ? (
        <SheetRow
          icon={<IconLock size={20} c={color.paper} />}
          label={`Block ${PEOPLE[chain.starter]?.name ?? 'starter'}`}
          detail="Their chains and links stop showing up. Undo in Settings"
          onPress={() => {
            extras.block(chain.starter);
            onClose();
            toast(`Blocked ${PEOPLE[chain.starter]?.name}. Undo in Settings`);
          }}
        />
      ) : null}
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
