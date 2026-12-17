import { useState } from 'react';
import { Appear } from '@/components/Appear';
import { Grow, Pop } from '@/components/Motion';
import { TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Press } from '@/components/Press';
import { Group, Screen, Section } from '@/components/Screen';
import { IconSend } from '@/components/Icons';
import { Mono, Txt } from '@/components/Txt';
import { PEOPLE } from '@/data/mock';
import { extras, useExtras } from '@/lib/extras';
import { toast } from '@/lib/ui';
import { color, font } from '@/theme/tokens';
import { useColors } from '@/theme/colors';

/** Social experiments: everyone works towards one shared goal. */
export default function Experiment() {
  const color = useColors();
  const ex = useExtras();
  const story = ex.experiments[0];
  const doors = ex.experiments[1];
  const [word, setWord] = useState('');
  const last = story.words[story.words.length - 1];
  const myTurn = last?.author !== 'you';
  const add = () => {
    const w = word.trim().split(/\s+/)[0];
    if (!w) return;
    if (!myTurn) {
      toast('Wait for someone else to add a word');
      return;
    }
    extras.addWord(story.id, w);
    setWord('');
  };
  return (
    <Screen title="Experiments" kicker="ONE GOAL, EVERYONE">
      <Section title={story.title} note={`${story.words.length}/${story.goal} WORDS`}>
        <Group style={{ padding: 16, gap: 14 }}>
          <Txt style={{ fontFamily: font.semibold, fontSize: 20, lineHeight: 30 }}>
            {story.words.map((w, i) => (
              <Txt key={i} style={{ fontFamily: w.author === 'you' ? font.black : font.semibold, fontSize: 20, color: w.author === 'you' ? color.blush : i === story.words.length - 1 ? color.paper : color.ash }}>
                {`${w.word} `}
              </Txt>
            ))}
            <Txt style={{ color: color.red, fontFamily: font.black, fontSize: 20 }}>_</Txt>
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {story.words.slice(-6).map((w, i) => (
              <Appear key={story.words.length - 6 + i} scale={0.5} spring>
                <Avatar id={w.author} size={22} />
              </Appear>
            ))}
            <Mono size={8}>{`LAST: ${PEOPLE[last?.author]?.name ?? ''}`}</Mono>
          </View>
          <Pop value={story.words.length}>
            <Mono size={9} c={color.ash}>{`WORD ${story.words.length} · LATEST “${last?.word ?? ''}”`}</Mono>
          </Pop>
          <Mono size={8}>{story.rule}</Mono>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput value={word} onChangeText={setWord} onSubmitEditing={add} maxLength={24} placeholder={myTurn ? 'Your one word' : 'Wait for the next person'} placeholderTextColor={color.dim} editable={myTurn} style={{ flex: 1, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: color.w(0.08), color: color.paper, fontFamily: font.bold, fontSize: 15 }} />
            <Press accessibilityRole="button" accessibilityLabel="Add word" onPress={add} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: myTurn && word.trim() ? color.red : color.w(0.08), alignItems: 'center', justifyContent: 'center' }}>
              <IconSend c={color.onRed} />
            </Press>
          </View>
          <Bar n={story.words.length} goal={story.goal} />
        </Group>
      </Section>
      <Section title={doors.title} note={`${doors.words.length}/${doors.goal}`}>
        <Group style={{ padding: 16, gap: 12 }}>
          <Txt v="body">{doors.rule}</Txt>
          <Bar n={doors.words.length} goal={doors.goal} />
          <Press accessibilityRole="button" onPress={() => { extras.addWord(doors.id, 'door'); toast('Your door is number ' + (doors.words.length + 1)); }} style={{ height: 44, borderRadius: 22, backgroundColor: color.red, alignItems: 'center', justifyContent: 'center' }}>
            <Txt style={{ fontFamily: font.black, fontSize: 15, color: color.onRed }}>Add a door</Txt>
          </Press>
        </Group>
      </Section>
    </Screen>
  );
}

function Bar({ n, goal }: { n: number; goal: number }) {
  const color = useColors();
  return (
    <View style={{ gap: 6 }}>
      <Grow value={n / goal} fill={color.paper} />
      <Mono size={8}>{`${Math.round((n / goal) * 100)}% TO THE GOAL`}</Mono>
    </View>
  );
}
