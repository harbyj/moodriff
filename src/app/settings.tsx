import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { IconBell, IconBook, IconBookmark, IconDownload, IconEdit, IconFilm, IconFlag, IconGlobe, IconHourglass, IconLock, IconSound, IconUsers } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Group, Pills, Row, Screen, Section, ToggleRow } from '@/components/Screen';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { extras, useExtras } from '@/lib/extras';
import { toast, uiStore, useUI } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';
import { Seal, Verified } from '@/components/Verified';

const WHO = [
  { key: 'everyone', label: 'Everyone' },
  { key: 'following', label: 'People I follow' },
  { key: 'nobody', label: 'No one' },
] as const;

/** Settings: account, notifications, privacy, playback, accessibility. */
export default function Settings() {
  const color = useColors();
  const ex = useExtras();
  const ui = useUI();
  const st = ex.settings;
  const n = st.notify;
  return (
    <Screen title="Settings">
      <View style={{ paddingHorizontal: 16, marginTop: 18 }}>
        <Group>
          <Press accessibilityRole="button" onPress={() => router.push('/edit-profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
            <Avatar id="you" size={56} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Txt style={{ fontFamily: font.black, fontSize: 18 }}>{ex.profile.name}</Txt><Verified id={'you'} size={16} /></View>
              <Mono size={8}>{`@${PEOPLE.you.handle} · ${PEOPLE.you.city}`}</Mono>
              <Txt numberOfLines={1} style={{ fontFamily: font.regular, fontSize: 13, color: color.smoke }}>{ex.profile.status}</Txt>
            </View>
            <IconEdit c={color.ash} />
          </Press>
          <Row
            icon={<Seal size={20} fill={ex.verify === 'verified' ? undefined : color.smoke} />}
            label={ex.verify === 'verified' ? 'Verified' : ex.verify === 'review' ? 'Verification in review' : 'Get verified'}
            detail={ex.verify === 'verified' ? 'The seal shows next to your name' : ex.verify === 'review' ? 'Usually a few days. In the demo, seconds' : 'Show people it’s really you'}
            onPress={() => router.push('/verify')}
            last
          />
        </Group>
      </View>

      <Section title="Appearance">
        <Pills
          items={[
            { key: 'system', label: 'Match phone' },
            { key: 'light', label: 'Light' },
            { key: 'dark', label: 'Dark' },
          ]}
          value={st.theme}
          onChange={(v) => extras.setting('theme', v)}
        />
        <Txt style={{ marginTop: 10, marginLeft: 4, fontFamily: font.regular, fontSize: 12.5, lineHeight: 17, color: color.smoke }}>Watch and the camera stay dark so footage looks its best.</Txt>
      </Section>

      <Section title="Your things">
        <Group>
          <Row icon={<IconBookmark size={18} c={color.paper} />} label="Saved" detail={`${Object.values(ex.saved).filter(Boolean).length} chains`} onPress={() => router.push('/saved')} />
          <Row icon={<IconFilm size={18} c={color.paper} />} label="Drafts" detail={`${ex.drafts.length} unfinished link${ex.drafts.length === 1 ? '' : 's'}`} onPress={() => router.push('/drafts')} />
          <Row icon={<IconHourglass size={18} c={color.paper} />} label="Time capsules" detail={`${ex.capsules.filter((c) => !c.opened).length} sealed`} onPress={() => router.push('/capsules')} />
          <Row icon={<IconUsers size={18} c={color.paper} />} label="Riff Circles" detail={`${ex.circles.length} active`} onPress={() => router.push('/circles')} last />
        </Group>
      </Section>

      <Section title="Notifications">
        <Group>
          <ToggleRow icon={<IconBell size={18} c={color.paper} />} label="Someone catches your link" on={n.catches} onChange={(v) => extras.notify('catches', v)} />
          <ToggleRow label="A friend passes you a link" detail="You get 24 hours to catch it" on={n.passes} onChange={(v) => extras.notify('passes', v)} />
          <ToggleRow label="Comments and replies" on={n.comments} onChange={(v) => extras.notify('comments', v)} />
          <ToggleRow label="New followers" on={n.follows} onChange={(v) => extras.notify('follows', v)} />
          <ToggleRow label="Today’s prompt" detail="Once a day, never more" on={n.daily} onChange={(v) => extras.notify('daily', v)} />
          <ToggleRow label="Circles" on={n.circles} onChange={(v) => extras.notify('circles', v)} />
          <ToggleRow label="Capsules opening" on={n.capsules} onChange={(v) => extras.notify('capsules', v)} />
          <ToggleRow label="Quiet hours" detail="Nothing between 23:00 and 08:00 your time" on={st.quietHours} onChange={(v) => extras.setting('quietHours', v)} last />
        </Group>
      </Section>

      <Section title="Privacy">
        <Group>
          <ToggleRow icon={<IconLock size={18} c={color.paper} />} label="Private account" detail="Only people you approve see your links" on={st.privateAccount} onChange={(v) => extras.setting('privateAccount', v)} />
          <ToggleRow icon={<IconGlobe size={18} c={color.paper} />} label="Show my city" on={st.showCity} onChange={(v) => extras.setting('showCity', v)} />
          <ToggleRow label="Show my local time" on={st.showLocalTime} onChange={(v) => extras.setting('showLocalTime', v)} last />
        </Group>
        <Choice title="Who can pass you a link" value={st.whoCanPass} onChange={(v) => extras.setting('whoCanPass', v)} />
        <Choice title="Who can comment" value={st.whoCanComment} onChange={(v) => extras.setting('whoCanComment', v)} />
        <View style={{ marginTop: 16, gap: 8 }}>
          <Mono size={9} style={{ paddingHorizontal: 4 }}>WHO CAN FORK YOUR NEW CHAINS</Mono>
          <Pills
            items={[
              { key: 'anyone', label: 'Anyone' },
              { key: 'followers', label: 'Followers' },
              { key: 'nobody', label: 'Only The Cut' },
            ]}
            value={st.defaultRemix}
            onChange={(v) => extras.setting('defaultRemix', v)}
          />
        </View>
      </Section>

      <Section title="Blocked" note={`${ex.blocked.length}`}>
        <Group>
          {ex.blocked.length === 0 ? (
            <Row label="No one" detail="Block someone from the … menu on their chain or profile" last />
          ) : (
            ex.blocked.map((id, i) => (
              <Row
                key={id}
                label={PEOPLE[id]?.name ?? id}
                detail={PEOPLE[id]?.city}
                last={i === ex.blocked.length - 1}
                right={
                  <Press accessibilityRole="button" onPress={() => extras.block(id, false)} style={{ height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: color.w(0.08), justifyContent: 'center' }}>
                    <Txt style={{ fontFamily: font.heavy, fontSize: 13, color: color.ash }}>Unblock</Txt>
                  </Press>
                }
              />
            ))
          )}
        </Group>
      </Section>

      <Section title="Watching">
        <Group>
          <ToggleRow icon={<IconSound size={18} c={color.paper} />} label="Sound" on={!ui.muted} onChange={(v) => uiStore.setMuted(!v)} />
          <ToggleRow label="Captions" detail="Auto captions on links with speech" on={st.captions} onChange={(v) => extras.setting('captions', v)} />
          <ToggleRow label="Autoplay the next chain" on={st.autoplay} onChange={(v) => extras.setting('autoplay', v)} />
          <ToggleRow label="Data saver" detail="Lower quality on mobile data" on={st.dataSaver} onChange={(v) => extras.setting('dataSaver', v)} last />
        </Group>
      </Section>

      <Section title="Accessibility">
        <Group>
          <ToggleRow label="Reduce motion" detail="No cup-flight cuts or bursts" on={st.reduceMotion} onChange={(v) => extras.setting('reduceMotion', v)} />
          <ToggleRow label="Haptics" on={st.haptics} onChange={(v) => extras.setting('haptics', v)} last />
        </Group>
      </Section>

      <Section title="Help and about">
        <Group>
          <Row icon={<IconBook size={18} c={color.paper} />} label="How chains work" onPress={() => router.push('/first-open')} />
          <Row icon={<IconFlag size={18} c={color.paper} />} label="Community rules" detail="18+, be kind, your own footage only" onPress={() => toast('Community rules open on the web')} />
          <Row icon={<IconDownload size={18} c={color.paper} />} label="Download your data" detail="Every link, comment and message" onPress={() => toast('We’ll email you a file within 48 hours')} />
          <Row label="Log out" onPress={() => toast('Accounts come with the real backend')} danger last />
        </Group>
        <Mono size={8} style={{ marginTop: 14, textAlign: 'center' }}>MOODRIFF · PROTOTYPE 0.5</Mono>
      </Section>
    </Screen>
  );
}

function Choice({ title, value, onChange }: { title: string; value: 'everyone' | 'following' | 'nobody'; onChange: (v: 'everyone' | 'following' | 'nobody') => void }) {
  return (
    <View style={{ marginTop: 16, gap: 8 }}>
      <Mono size={9} style={{ paddingHorizontal: 4 }}>{title}</Mono>
      <Pills items={WHO.map((w) => ({ key: w.key, label: w.label }))} value={value} onChange={onChange} />
    </View>
  );
}
