import { router } from 'expo-router';
import { View } from 'react-native';

import { Appear } from '@/components/Appear';
import { Button } from '@/components/Buttons';
import { Pop, Pulse } from '@/components/Motion';
import { Group, Row, Screen, Section } from '@/components/Screen';
import { Mono, Txt } from '@/components/Txt';
import { Seal } from '@/components/Verified';
import { extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/**
 * Get verified. The seal means MoodRiff checked it's really you; it is not for
 * sale and not a popularity prize. In the demo a request is approved in seconds.
 */
export default function Verify() {
  const color = useColors();
  const ex = useExtras();
  const state = ex.verify;
  const checks = [
    { label: 'Email confirmed', detail: 'you@moodriff.app', ok: true },
    { label: 'Two-step sign in', detail: 'Codes from your authenticator app', ok: true },
    { label: 'Profile photo', detail: ex.profile.photo ? 'Set' : 'Add a real photo of you', ok: !!ex.profile.photo, go: () => router.push('/edit-profile') },
    { label: 'Active for 30 days', detail: '6-day catch streak, 9 links added', ok: true },
    { label: 'ID check', detail: 'A photo of an ID and a 3 second selfie video. Deleted after review', ok: state !== 'none' },
  ];
  const ready = checks.slice(0, 4).every((c) => c.ok);

  return (
    <Screen
      footer={
        state === 'none' ? (
          <Button tone="paper" label={ready ? 'Verify my ID and send' : 'Add a profile photo first'} disabled={!ready} onPress={() => extras.requestVerify()} />
        ) : state === 'verified' ? (
          <Button tone="outline" label="Done" onPress={() => router.back()} />
        ) : null
      }>
      <View style={{ alignItems: 'center', paddingHorizontal: 28, marginTop: 18, gap: 10 }}>
        <View style={{ width: 132, height: 132, marginBottom: 10, alignItems: 'center', justifyContent: 'center' }}>
          {state === 'review' ? (
            <Pulse size={132} color={color.red} rings={3}>
              <Seal size={86} />
            </Pulse>
          ) : (
            <Pop value={state} to={1.18}>
              <Seal size={state === 'verified' ? 104 : 92} fill={state === 'verified' ? undefined : color.w(0.14)} tick={state === 'verified' ? undefined : color.smoke} />
            </Pop>
          )}
        </View>
        <Appear key={state} y={10} style={{ alignItems: 'center', gap: 8 }}>
          <Mono size={9}>{state === 'verified' ? 'APPROVED' : state === 'review' ? 'IN REVIEW' : 'VERIFICATION'}</Mono>
          <Txt style={{ fontFamily: font.black, fontSize: 32, lineHeight: 35, letterSpacing: -1, textAlign: 'center' }}>
            {state === 'verified' ? 'You’re verified' : state === 'review' ? 'Checking it’s you' : 'Show it’s really you'}
          </Txt>
          <Txt style={{ fontFamily: font.semibold, fontSize: 15, lineHeight: 21, color: color.ash, textAlign: 'center' }}>
            {state === 'verified'
              ? 'The red seal now sits next to your name on your profile, your links, comments and chats.'
              : state === 'review'
                ? 'A person on our team looks at every request. Usually a few days. In this demo, a few seconds.'
                : 'The red seal tells people the account belongs to the person it says. It isn’t for sale and it isn’t about follower counts.'}
          </Txt>
        </Appear>
      </View>

      <Section title="What we check">
        <Group>
          {checks.map((c, i) => (
            <Row
              key={c.label}
              label={c.label}
              detail={c.detail}
              onPress={c.ok ? undefined : c.go}
              last={i === checks.length - 1}
              right={
                c.ok ? (
                  <Seal size={22} fill={color.paper} tick={color.ink} />
                ) : (
                  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: color.w(0.2) }} />
                )
              }
            />
          ))}
        </Group>
      </Section>

      {state === 'verified' ? (
        <View style={{ alignItems: 'center', marginTop: 22 }}>
          <Txt
            onPress={() => {
              extras.dropVerify();
              toast('Seal removed');
            }}
            style={{ fontFamily: font.bold, fontSize: 13, color: color.smoke }}>
            Remove my seal (demo reset)
          </Txt>
        </View>
      ) : null}
    </Screen>
  );
}
