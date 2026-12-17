import { darkColors } from '@/theme/tokens';
import { View } from 'react-native';
import { Breathe, Pop } from '@/components/Motion';

import { Appear } from '@/components/Appear';
import { Button } from '@/components/Buttons';
import { GlassChip } from '@/components/Glass';
import { IconFastForward } from '@/components/Icons';
import { Press } from '@/components/Press';
import { Screen, Section, useTick } from '@/components/Screen';
import { Still } from '@/components/Still';
import { Mono, Txt } from '@/components/Txt';
import { localTime } from '@/lib/cities';
import { countdown, extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const FRAMES = ['red-cup-later-yuna', 'dw-kenji', 'wn-priya', 'rc-noor', 'wn-elif', 'rc-ada', 'red-cup-later-amara', 'rc-jonas', 'rc-sam', 'dw-lucas', 'wn-sofia', 'rc-mateo'];

/**
 * Same Moment: everyone films at the same second, wherever they are.
 * Noon in one city, midnight in another, stitched into one montage.
 */
export default function Moment() {
  const color = useColors();
  const ex = useExtras();
  const m = ex.moment;
  const now = useTick(250);
  const left = m.at - now;
  const live = left <= 0 && left > -60_000;
  const over = left <= -60_000 || m.captured;

  return (
    <Screen
      kicker="SAME MOMENT · ONE SECOND, EVERY CITY"
      title={m.title}
      footer={
        m.captured ? (
          <Button tone="paper" label="Share the montage" onPress={() => toast('Montage saved. 12 cities, 3 seconds each')} />
        ) : live ? (
          <Button chain label="Film it now" onPress={() => extras.captureMoment()} />
        ) : m.joined ? (
          <Button tone="outline" label="You’re in. We’ll buzz you" disabled />
        ) : (
          <Button chain label="I’ll be there" onPress={() => extras.joinMoment()} />
        )
      }>
      <View style={{ alignItems: 'center', marginTop: 26, gap: 8 }}>
        {m.captured || over ? (
          <Appear scale={0.8} spring>
            <Txt style={{ fontFamily: font.black, fontSize: 40, letterSpacing: -1.4 }}>Captured</Txt>
          </Appear>
        ) : live ? (
          <Appear scale={0.6} spring>
            <Breathe amount={0.06} period={900}>
              <View style={{ height: 86, paddingHorizontal: 30, borderRadius: 43, backgroundColor: color.red, justifyContent: 'center' }}>
                <Txt style={{ fontFamily: font.black, fontSize: 50, letterSpacing: -1.6, color: color.onRed }}>NOW</Txt>
              </View>
            </Breathe>
          </Appear>
        ) : (
          <Pop value={Math.ceil(left / 1000) <= 10 ? Math.ceil(left / 1000) : 0} to={1.12}>
            <Txt style={{ fontFamily: font.mono, fontSize: 52, letterSpacing: 2, color: left < 10_000 ? color.blush : color.paper }}>{countdown(left)}</Txt>
          </Pop>
        )}
        <Mono size={9}>{m.captured ? 'YOUR SECOND IS IN THE MONTAGE' : live ? `${Math.ceil((60_000 + left) / 1000)}S LEFT TO FILM` : `${m.joined ? '4,212' : '4,211'} PEOPLE IN ${m.cities.length} CITIES WAITING`}</Mono>
        {!live && !m.captured ? (
          <Press accessibilityRole="button" onPress={() => extras.skipMoment()} style={{ marginTop: 6, height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: color.w(0.07), flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <IconFastForward size={12} c={color.ash} />
            <Mono c={color.ash} size={8}>PROTOTYPE · SKIP TO 8 SECONDS BEFORE</Mono>
          </Press>
        ) : null}
      </View>

      {m.captured ? (
        <Section title="The montage" note={`${FRAMES.length + 1} CITIES · SAME SECOND`}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            <Appear scale={0.85} style={{ width: '32.4%' }}>
              <Tile id="you-standin" city="Lisbon" at={m.at} />
            </Appear>
            {FRAMES.map((f, i) => (
              <Appear key={f} scale={0.85} delay={80 + i * 55} style={{ width: '32.4%' }}>
                <Tile id={f} city={m.cities[i % m.cities.length]} at={m.at} />
              </Appear>
            ))}
          </View>
        </Section>
      ) : (
        <Section title="Where it lands" note="LOCAL TIME AT THE MOMENT">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {['Lisbon', ...m.cities].map((c) => (
              <GlassChip key={c} style={{ height: 34 }}>
                <Txt style={{ fontFamily: font.heavy, fontSize: 12 }}>{c}</Txt>
                <Mono size={9} c={color.ash}>{localTime(c, m.at)}</Mono>
              </GlassChip>
            ))}
          </View>
        </Section>
      )}
    </Screen>
  );
}

function TileBody({ id, city, at }: { id: string; city: string; at: number }) {
  const color = darkColors;
  return (
    <View style={{ width: '100%', aspectRatio: 0.75, borderRadius: 12, overflow: 'hidden' }}>
      <Still id={id} style={{ position: 'absolute', inset: 0 }} />
      <View style={{ position: 'absolute', left: 6, bottom: 6, right: 6 }}>
        <Mono size={7} c={color.paper}>{`${city} ${localTime(city, at)}`}</Mono>
      </View>
    </View>
  );
}

/** Sits on footage: always dark. */
function Tile(props: Parameters<typeof TileBody>[0]) {
  return (
    <Dark>
      <TileBody {...props} />
    </Dark>
  );
}
