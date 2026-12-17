import { darkColors } from '@/theme/tokens';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';

import { Appear } from '@/components/Appear';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Buttons';
import { GlassChip } from '@/components/Glass';
import { IconLock } from '@/components/Icons';
import { Screen, useTick } from '@/components/Screen';
import { Still } from '@/components/Still';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { localTime } from '@/lib/cities';
import { extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { Dark, useColors } from '@/theme/colors';

const STILL: Record<string, string> = { kenji: 'dw-kenji', sofia: 'wn-sofia', ada: 'rc-ada', elif: 'wn-elif', lucas: 'dw-lucas' };

/**
 * Elsewhere: you and one stranger in another time zone get the same prompt.
 * Neither sees the other's clip until both have filmed. Then they reveal side by side.
 */
export default function Elsewhere() {
  const ex = useExtras();
  const e = ex.elsewhere;
  const now = useTick(500);
  const p = PEOPLE[e.partner];
  const waiting = e.mineDone && !e.revealed;
  useEffect(() => {
    if (waiting && now >= e.revealAt) extras.elsewhereReveal();
  }, [waiting, now, e.revealAt]);

  return (
    <Screen
      title={e.prompt}
      kicker="ELSEWHERE · SAME PROMPT, TWO CITIES"
      footer={
        !e.mineDone ? (
          <Button chain label="Film your side" onPress={() => extras.elsewhereRecord()} />
        ) : e.revealed ? (
          <View style={{ gap: 10 }}>
            <Button tone="paper" label="Make it a chain" onPress={() => toast(`Chain started with ${p.name}. You both hold link 01 and 02`)} />
            <Button tone="outline" label="New prompt, new stranger" onPress={() => extras.elsewhereNext()} />
          </View>
        ) : (
          <Button tone="outline" label={`Waiting for ${p.name}…`} disabled />
        )
      }>
      <View style={{ paddingHorizontal: 16, marginTop: 18, flexDirection: 'row', gap: 8, height: 400 }}>
        <Side label="YOU · LISBON" sub={localTime('Lisbon', now)} done={e.mineDone} reveal>
          {e.mineDone ? (
            <Appear duration={500} scale={1.05} style={{ position: 'absolute', inset: 0 }}>
              <Still id="you-standin" style={{ position: 'absolute', inset: 0 }} />
            </Appear>
          ) : null}
        </Side>
        <Side label={`${p.name.toUpperCase()} · ${p.city.toUpperCase()}`} sub={localTime(p.city, now)} done reveal={e.revealed}>
          <Still id={STILL[e.partner] ?? 'dw-kenji'} blur={40} style={{ position: 'absolute', inset: 0 }} />
          {e.revealed ? (
            <Appear duration={900} scale={1.08} style={{ position: 'absolute', inset: 0 }}>
              <Still id={STILL[e.partner] ?? 'dw-kenji'} style={{ position: 'absolute', inset: 0 }} />
            </Appear>
          ) : null}
        </Side>
      </View>
      <View style={{ paddingHorizontal: 20, marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar id={e.partner} size={40} />
        <View style={{ flex: 1 }}>
          <Txt style={{ fontFamily: font.black, fontSize: 16 }}>{e.revealed ? `You and ${p.name}` : 'A stranger, far away'}</Txt>
          <Txt v="body">
            {e.revealed
              ? `${p.city} is ${localTime(p.city, now)} right now. Say hi, or turn these two into the start of a chain.`
              : waiting
                ? `They filmed theirs. Reveal in ${Math.max(0, Math.ceil((e.revealAt - now) / 1000))}s.`
                : 'You will see who it was and what they filmed only after you film yours.'}
          </Txt>
        </View>
      </View>
    </Screen>
  );
}

function SideBody({ label, sub, done, reveal, children }: { label: string; sub: string; done: boolean; reveal: boolean; children?: ReactNode }) {
  const color = darkColors;
  return (
    <View style={{ flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: color.panel }}>
      {children}
      {!done ? (
        <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.red, borderRadius: 24 }}>
          <Mono size={9} c={color.red}>YOUR SIDE</Mono>
        </View>
      ) : null}
      {done && !reveal ? (
        <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <IconLock c={color.paper} size={26} />
          <Mono size={8} c={color.paper}>HIDDEN UNTIL YOU FILM</Mono>
        </View>
      ) : null}
      <LinearGradient colors={['rgba(21,20,25,0.6)', 'rgba(21,20,25,0)']} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 90 }} />
      <Appear style={{ position: 'absolute', left: 10, top: 10, right: 10, gap: 4 }}>
        <GlassChip style={{ alignSelf: 'flex-start' }}>
          <Mono size={7} c={color.paper}>{label}</Mono>
        </GlassChip>
        <Mono size={8} c={color.ash} style={{ marginLeft: 4 }}>{sub}</Mono>
      </Appear>
    </View>
  );
}


/** Sits on footage: always dark. */
function Side(props: Parameters<typeof SideBody>[0]) {
  return (
    <Dark>
      <SideBody {...props} />
    </Dark>
  );
}
