import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ActivityIndicator, Platform, Share, View } from 'react-native';

import { IconDownload, IconFilm, IconFrame, IconLinkCopy, IconShare } from './Icons';
import { Sheet, SheetRow } from './Sheet';
import { Txt } from './Txt';
import { clipSource, filmSource, localUri, needsServerStitch, type FileSource } from '@/data/clips';
import { PEOPLE } from '@/data/mock';
import { pad2 } from '@/data/store';
import type { Chain, Link } from '@/data/types';
import { saveToPhotos } from '@/lib/save';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

const chainUrl = (c: Chain) => `https://moodriff.app/c/${c.id}`;

/**
 * Save and share. Downloads are real MP4 files: the full link with its
 * watermark, or the whole chain cut together with end credits.
 */
export function SaveSheet({
  visible,
  onClose,
  chain,
  path,
  index,
  onFrame,
}: {
  visible: boolean;
  onClose: () => void;
  chain: Chain;
  path: Link[];
  index: number;
  onFrame: () => void;
}) {
  const color = useColors();
  const [busy, setBusy] = useState<string | null>(null);
  const link = path[index];
  const who = link ? PEOPLE[link.author] : undefined;
  const clip = link ? clipSource(link) : undefined;
  const film = filmSource(chain, path);
  const stitch = needsServerStitch(path);
  const total = path.reduce((s, l) => s + l.duration, 0);

  const run = async (key: string, src: FileSource, done: string) => {
    setBusy(key);
    try {
      const uri = await localUri(src);
      await saveToPhotos(uri, done);
    } catch {
      toast('Could not save. Try again');
    }
    setBusy(null);
    onClose();
  };

  const shareVideo = async () => {
    const src = film ?? clip;
    if (!src) return;
    setBusy('share');
    try {
      const uri = await localUri(src);
      if (Platform.OS === 'web') await Share.share({ message: `“${chain.title}” on moodriff ${chainUrl(chain)}` });
      else await Share.share({ url: uri, message: `“${chain.title}” on moodriff. Catch the next link: ${chainUrl(chain)}` });
    } catch {
      toast('Could not share. Try again');
    }
    setBusy(null);
    onClose();
  };

  const spin = (k: string) => (busy === k ? <ActivityIndicator color={color.paper} /> : null);

  return (
    <Sheet visible={visible} onClose={onClose} title={`SAVE · ${chain.title.toUpperCase()}`}>
      {link && who ? (
        <SheetRow
          icon={spin('clip') ?? <IconDownload size={20} c={color.paper} />}
          label={`Save ${who.name}’s link`}
          detail={link.noDownload && link.author !== 'you' ? `${who.name} turned off downloads for this link` : `Full clip with the moodriff mark and ${who.name}’s credit`}
          note={`LINK ${pad2(index + 1)} · ${link.duration.toFixed(1)}S`}
          disabled={!clip || !!busy || (!!link.noDownload && link.author !== 'you')}
          onPress={() => clip && run('clip', clip, `Link ${pad2(index + 1)} saved to Photos`)}
        />
      ) : null}
      <SheetRow
        icon={spin('film') ?? <IconFilm size={20} c={color.paper} />}
        label="Save the whole chain"
        detail={
          stitch
            ? 'Your recorded link is in this chain. Cutting real clips together happens on the moodriff server, which this prototype does not have yet.'
            : `${path.length} links cut together, with the end credits`
        }
        note={stitch ? 'SERVER' : `${path.length} LINKS · ${Math.round(total + 3)}S`}
        disabled={!film || !!busy}
        onPress={() => film && run('film', film, 'The whole chain is in Photos')}
      />
      <SheetRow
        icon={<IconFrame size={20} c={color.paper} />}
        label="Save this frame"
        detail="A still of what is on screen, marked"
        disabled={!!busy}
        onPress={() => {
          onClose();
          setTimeout(onFrame, 240);
        }}
      />
      <View style={{ height: 1, backgroundColor: color.hairline, marginHorizontal: 20, marginVertical: 6 }} />
      <SheetRow
        icon={spin('share') ?? <IconShare size={20} c={color.paper} />}
        label="Share the video"
        detail="Send the file to any app, with a link back to the chain"
        disabled={(!film && !clip) || !!busy}
        onPress={shareVideo}
      />
      <SheetRow
        icon={<IconLinkCopy size={20} c={color.paper} />}
        label="Copy link"
        detail="Opens the chain in the web player, no account needed"
        disabled={!!busy}
        onPress={async () => {
          await Clipboard.setStringAsync(chainUrl(chain)).catch(() => {});
          toast('Link copied');
          onClose();
        }}
      />
      {busy ? (
        <Txt style={{ fontFamily: font.semibold, fontSize: 12, color: color.smoke, textAlign: 'center', marginTop: 4 }}>Preparing the file…</Txt>
      ) : null}
    </Sheet>
  );
}
