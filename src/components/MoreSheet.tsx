import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';

import { IconChart, IconBookmark, IconChat, IconEdit, IconEyeOff, IconFlag, IconLinkCopy, IconLock, IconMute, IconQR, IconSound, IconTrash } from './Icons';
import { useRepo } from '@/data/store';
import { extras } from '@/lib/extras';
import { Sheet, SheetRow } from './Sheet';
import { PEOPLE } from '@/data/mock';
import type { Chain, Conversation, Link } from '@/data/types';
import { toast, uiStore, useUI } from '@/lib/ui';
import { color } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** The "more" menu on a chain: your link's tools, crew chat, sound, not interested, report. */
export function MoreSheet({ visible, onClose, chain, link, chat, following }: { visible: boolean; onClose: () => void; chain: Chain; link?: Link; chat?: Conversation; following?: boolean }) {
  const color = useColors();
  const repo = useRepo();
  const [sure, setSure] = useState(false);
  const mine = link?.author === 'you';
  const after = link ? chain.links.filter((l) => l.parentId === link.id).length : 0;
  const close = () => {
    setSure(false);
    onClose();
  };
  const ui = useUI();
  const crew = new Set(chain.links.map((l) => l.author));
  const inCrew = crew.has('you');
  return (
    <Sheet visible={visible} onClose={close} title={chain.title.toUpperCase()}>
      {mine && link ? (
        <>
          <SheetRow
            icon={<IconChart size={20} c={color.paper} />}
            label="Insights"
            detail="Views, riffs, saves, shares, who caught it, where it was watched"
            onPress={() => {
              close();
              router.push({ pathname: '/insights', params: { chainId: chain.id, linkId: link.id } });
            }}
          />
          <SheetRow
            icon={<IconEdit size={20} c={color.paper} />}
            label="Edit your link"
            detail="Caption and download setting. The clip itself stays as filmed"
            onPress={() => {
              close();
              router.push({ pathname: '/edit-link', params: { chainId: chain.id, linkId: link.id } });
            }}
          />
          <SheetRow
            icon={<IconTrash size={20} c={color.blush} />}
            label={sure ? 'Tap again to delete for good' : 'Delete your link'}
            detail={after ? `${after} link${after === 1 ? '' : 's'} caught from yours come off with it` : 'Removed from the chain and your profile'}
            danger
            onPress={() => {
              if (!sure) {
                setSure(true);
                return;
              }
              repo.removeLink(chain.id, link.id);
              close();
              toast('Your link was deleted');
            }}
          />
        </>
      ) : null}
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
          close();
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
        icon={<IconLinkCopy size={20} c={color.paper} />}
        label="Copy link"
        onPress={() => {
          Clipboard.setStringAsync(`https://moodriff.app/c/${chain.id}${link ? `/${link.id}` : ''}`).catch(() => {});
          close();
          toast('Link copied');
        }}
      />
      {!mine ? (
        <SheetRow
          icon={<IconFlag size={20} c={color.blush} />}
          label="Report"
          detail="Tell us if a link breaks the rules. The crew is not told who reported."
          danger
          onPress={() => {
            close();
            router.push({ pathname: '/report', params: link ? { kind: 'link', id: link.id, chainId: chain.id } : { kind: 'chain', id: chain.id } });
          }}
        />
      ) : null}
    </Sheet>
  );
}
