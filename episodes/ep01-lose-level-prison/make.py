"""Writes episode.json for EP01: What If You Leveled Up Every Time You LOST a Fight... in PRISON?
Run: python3 episodes/ep01-lose-level-prison/make.py
"""
import json, os, re

ORANGE = '#FF8A3D'
def jump(skin, hair, hairColor='#1c1512', **k):
    return {'shirt': ORANGE, 'pants': ORANGE, 'skin': skin, 'hair': hair, 'hairColor': hairColor, **k}

CAST = {
    'you': {'look': {'shirt': '#FFD23F'}},
    'pip': {'name': 'Pip', 'look': jump('#e8b48f', 'bald', '#d9d9d9', beard=True, glasses=True), 'voice': 'pip', 'scale': 0.88},
    'dex': {'name': 'Dex', 'look': jump('#5a3a22', 'curly', '#111111'), 'voice': 'dex'},
    'slick': {'name': 'Slick', 'look': jump('#f1c9a5', 'side', '#a0662f'), 'voice': 'slick'},
    'tank': {'name': 'Tank', 'look': jump('#6b4226', 'buzz', '#1a1a1a', beard=True), 'voice': 'tank', 'scale': 1.28},
    'reyes': {'name': 'Officer Reyes', 'look': {'shirt': '#2f4a7a', 'pants': '#1b1f3b', 'skin': '#8d5524', 'hair': 'bun', 'hairColor': '#111111', 'cap': '#1b1f3b'}, 'voice': 'reyes'},
    'hooper': {'look': jump('#3b2417', 'afro', '#111111')},
    'hammer': {'look': jump('#d9a77c', 'buzz', '#6b4a2b', beard=True, glasses=True)},
}
VOICES = {
    'narrator': 'lY7NgNv4OcVdRnP16zq8',  # Jay
    'pip': 'pqHfZKP75CvOlQylNhV4',  # Bill
    'dex': 'rPMkKgdwgIwqv4fXgR6N',  # Tyler
    'slick': 'N2lVS1w4EtoT3dr4eOWO',  # Callum
    'tank': 'IRHApOXLvnW57QJPQH2P',  # Adam
    'reyes': '7YaUDeaStRuoYg3FKsmU',  # Callie
}

def C(id, mark, face=None, mood=None, pose=None, walkTo=None, gaze=None):
    d = {'id': id, 'mark': mark}
    for k, v in (('face', face), ('mood', mood), ('pose', pose), ('walkTo', walkTo), ('gaze', gaze)):
        if v is not None: d[k] = v
    return d

def S(set, cam, cast, subject=None, over=None, words=None, crowd=None, location=None, intro=None, at=None):
    d = {'kind': 'scene', 'set': set, 'cam': cam, 'cast': cast}
    for k, v in (('subject', subject), ('over', over), ('words', words), ('crowd', crowd), ('location', location), ('intro', intro), ('at', at)):
        if v is not None: d[k] = v
    return d

def W(cue, text, color='yellow', **k):
    return {'at': {'cue': cue}, 'text': text, 'color': color, **k}

def cue(word):
    return {'cue': word}

LINES = []
def L(voice, text, *shots, spine=None, sfx=None):
    line = {'n': len(LINES) + 1, 'voice': voice, 'text': text, 'shots': list(shots)}
    # collect cue names used anywhere in this line and map each to its word
    used = set(re.findall(r"'cue': '([^']+)'", repr(line)) + re.findall(r"'cue': '([^']+)'", repr(spine or {})) + re.findall(r"'cue': '([^']+)'", repr(sfx or [])))
    if used:
        line['cues'] = {u: {'word': u.split('#')[0]} | ({'nth': int(u.split('#')[1]) - 1} if '#' in u else {}) for u in used}
    if all(sh.get('kind') == 'stamp' for sh in line['shots']): line['minSeconds'] = 2.2  # let the stamp land and be read
    if spine: line['spine'] = spine
    if sfx: line['sfx'] = sfx
    LINES.append(line)

N = 'narrator'
def chapter(n, title):
    L(N, f'Chapter {["", "one", "two", "three", "four", "five"][n]}. {title.capitalize()}.', {'kind': 'chapter', 'n': n, 'title': title.upper()})

# ---------------- COLD OPEN ----------------
L(N, 'You lose a fight. And then something really weird happens.',
  {'kind': 'title', 'lines': ['WHAT IF YOU LEVELED UP', 'EVERY TIME YOU LOST?'], 'stamp': 'IN PRISON'})
L(N, 'Your body gets stronger. Your brain gets sharper. Every single loss makes you better.',
  S('yard', 'medium', [C('you', 'center', 'camera', 'smug', 'flex')], subject='you', words=[W('stronger', 'STRONGER ▲', 'mint'), W('sharper', 'SHARPER ▲', 'mint', y=40)], crowd=False))
L(N, "There's just one problem. To level up, you have to lose. For real. And you're stuck in the one place where losing really, really hurts.",
  S('yard', 'wide', [C('you', 'center', 'camera', 'worried'), C('tank', 'court', 'you', 'angry', 'guard')], location='STATE PRISON · THE YARD'),
  S('yard', 'close', [C('tank', 'court', 'camera', 'angry', 'guard')], subject='tank', at=cue('hurts')))
L(N, 'This is Power Tax. Every power has a price.', {'kind': 'series'})

# ---------------- CH 1 ----------------
chapter(1, 'The first loss')
L(N, "Day one. You're doing ninety days for something very, very dumb. Don't worry. We'll get to that.",
  S('mess', 'wide', [C('you', 'door', None, 'worried', walkTo='seat')], location='MESS HALL · DAY 1 · 7:02 AM', crowd={'lookAt': 'you'}))
L(N, 'But first, intake. Officer Reyes hands you a jumpsuit, a toothbrush, and a pillow that feels like a bag of gravel.',
  S('cell', 'medium', [C('reyes', 'hall_r', 'you', 'neutral', 'holdUp'), C('you', 'hall', 'reyes', 'worried')], subject='reyes', location='INTAKE · DAY 1',
    intro={'name': 'OFFICER REYES', 'role': 'BLOCK C GUARD', 'trait': 'HAS NEVER SMILED', 'stat': 'SEES EVERYTHING', 'score': 9}))
L('reyes', 'Orange is the uniform. Yellow hoodie is not the uniform.',
  S('cell', 'close', [C('reyes', 'hall_r', 'camera', 'angry', 'point')], subject='reyes'))
L(N, 'You keep the hoodie. Nobody can explain how. Honestly, it is the least weird thing that happens to you this month.',
  S('cell', 'close', [C('you', 'hall', 'camera', 'smug')], subject='you', words=[W('hoodie', 'HOODIE: KEPT', 'yellow')]))
L(N, 'Your plan is simple. Keep your head down. Eat your mystery loaf. Talk to absolutely nobody.',
  S('mess', 'close', [C('you', 'seat', 'camera', 'neutral', 'sit', gaze=[0, -0.4])], subject='you', words=[W('loaf', 'MYSTERY LOAF', 'orange')]))
L(N, 'Then somebody sits down across from you.',
  S('mess', 'medium', [C('you', 'seat', 'pip', 'worried', 'sit'), C('pip', 'aisle', None, 'smug', walkTo='across')], subject='pip'))
L(N, "His name is Pip. He's the oldest man in the whole block.",
  S('mess', 'medium', [C('pip', 'across', 'camera', 'smug')], subject='pip', crowd=False,
    intro={'name': 'PIP', 'role': 'CELL C-9', 'trait': 'OLDEST MAN IN THE BLOCK', 'stat': 'WEIGHS 112 LBS', 'score': 2}))
L('pip', "That's a real nice tray, kid. Be a shame if it became my tray.",
  S('mess', 'ots', [C('you', 'seat', 'pip', 'worried', 'sit'), C('pip', 'across', 'you', 'smug', 'point')], subject='pip', over='you'))
L(N, "He's eighty-one years old. You figure you can take him.",
  S('mess', 'close', [C('you', 'seat', 'camera', 'smug', 'sit')], subject='you', words=[W('eighty-one', 'AGE 81', 'white')]))
L(N, 'You cannot take him.', {'kind': 'stamp', 'text': 'YOU CANNOT TAKE HIM'})
L(N, "One flick to the forehead, and you're flat on the floor, staring at the ceiling, while Pip eats your breakfast.",
  S('mess', 'high', [C('you', 'floor', None, 'shocked', 'down'), C('pip', 'center', 'you', 'happy', 'stand')], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}),
  spine={'HP': {'value': 85, 'at': cue('flick')}}, sfx=[{'at': cue('flick'), 'tag': 'bump'}])
L(N, 'And then you hear it.',
  S('mess', 'close', [C('you', 'floor', None, 'shocked', 'down')], subject='you', crowd=False))
L(N, 'Ding.', {'kind': 'stamp', 'text': 'LEVEL UP!', 'sub': 'LVL 1 → LVL 2', 'bg': '#3DDC84'},
  spine={'LEVEL': 2}, sfx=[{'at': 'start', 'tag': 'tick'}])
L(N, 'Your arms feel heavier. Your head feels clearer. Getting folded by a grandpa just made you stronger.',
  S('mess', 'medium', [C('you', 'center', 'camera', 'shocked', 'flex')], subject='you', words=[W('stronger', 'BUFF', 'mint')], crowd={'mood': 'shocked', 'lookAt': 'you'}))
L('dex', 'Bro. You good? You just got folded by Pip. Nobody gets folded by Pip.',
  S('mess', 'medium', [C('dex', 'table2', 'you', 'shocked', 'stand'), C('you', 'center', 'dex', 'worried')], subject='dex'))
L(N, "That's Dex, your cellmate. He swears he's innocent, he never stops talking, and he's the only person in here who's nice to you.",
  S('mess', 'medium', [C('dex', 'table2', 'camera', 'happy')], subject='dex', crowd=False,
    intro={'name': 'DEX', 'role': 'YOUR CELLMATE', 'trait': 'NEVER STOPS TALKING', 'stat': '400 PUSH-UPS A NIGHT', 'score': 7}))
L('dex', 'Rule one in here. Never lose a fight in your first week. Once people see you lose, they never stop testing you.',
  S('mess', 'ots', [C('you', 'center', 'dex', 'neutral'), C('dex', 'table2', 'you', 'worried', 'point')], subject='dex', over='you'))
L(N, 'Which, it turns out, is the best news you have ever heard.',
  S('mess', 'close', [C('you', 'center', 'camera', 'happy')], subject='you', crowd=False))
L(N, "You don't tell him about the ding. Not yet. First, you need to figure out the rules.",
  S('mess', 'close', [C('you', 'center', 'camera', 'smug')], subject='you', crowd=False))

# ---------------- CH 2 ----------------
chapter(2, 'The rules')
L(N, 'That night, back in your cell, you start running experiments.',
  S('cell', 'wide', [C('you', 'bunk', 'dex', 'smug'), C('dex', 'cellmate', 'you', 'neutral')], location='CELL C-14 · 10:40 PM'))
L(N, 'Test one. You challenge Dex to an arm wrestle, and you let him win. On purpose.',
  S('cell', {'from': {'pos': [-0.05, 1.6, 0.4], 'target': [-0.05, 1.05, -3.65]}, 'to': {'pos': [-0.05, 1.55, 0.0], 'target': [-0.05, 1.05, -3.65]}}, [C('you', 'bunk', 0.75, 'smug', 'holdUp'), C('dex', 'cellmate', -0.75, 'happy', 'holdUp')], words=[W('purpose', 'ON PURPOSE', 'pink')]))
L(N, 'Nothing. No ding. Faking a loss does not count. The power knows.',
  {'kind': 'stamp', 'text': 'FAKE LOSS = 0 XP', 'bg': '#1B1F3B'})
L(N, 'Test two. You try your absolute hardest. Dex still wins, easily.',
  S('cell', {'from': {'pos': [-0.05, 1.6, 0.4], 'target': [-0.05, 1.05, -3.65]}, 'to': {'pos': [-0.05, 1.55, 0.0], 'target': [-0.05, 1.05, -3.65]}}, [C('dex', 'cellmate', -0.75, 'smug', 'holdUp'), C('you', 'bunk', 0.75, 'angry', 'holdUp')]),
  spine={'HP': {'value': 80, 'at': cue('easily')}})
L('dex', 'Four hundred push-ups a night, baby. Every single night.',
  S('cell', 'medium', [C('dex', 'cellmate', 'camera', 'happy', 'flex')], subject='dex'))
L(N, 'Ding. Level three.',
  S('cell', 'close', [C('you', 'bunk', 'camera', 'happy')], subject='you', words=[W('three', 'LVL 3', 'mint', size=1.4)]),
  spine={'LEVEL': {'value': 3, 'at': cue('ding')}})
L(N, 'Test three. Does it even have to be a fight? You play cards with Dex, and you lose every single hand.',
  S('cell', {'from': {'pos': [-0.05, 1.6, 0.4], 'target': [-0.05, 1.05, -3.65]}, 'to': {'pos': [-0.05, 1.55, 0.0], 'target': [-0.05, 1.05, -3.65]}}, [C('you', 'bunk', 0.75, 'sad', 'sit'), C('dex', 'cellmate', -0.75, 'happy', 'holdUp')]))
L(N, 'Ding. But it is a tiny ding. The bigger the loss, the bigger the level.',
  {'kind': 'stamp', 'text': 'BIGGER LOSS = BIGGER LEVEL', 'bg': '#3DDC84'})
L(N, 'So that is the rule. You have to really try. And you still have to lose.',
  {'kind': 'stamp', 'text': 'TRY HARD. LOSE ANYWAY.', 'sub': 'THE ONLY WAY IT COUNTS'})
L(N, "And here's the strange thing. Real brains work a little like this too.",
  S('cell', 'close', [C('you', 'bunk', 'camera', 'neutral', gaze=[0.3, 0.4])], subject='you'))
L(N, 'Scientists call it the hypercorrection effect. When you are totally sure you are right, and you turn out to be wrong, you are more likely to fix that mistake for good.',
  {'kind': 'stamp', 'text': 'HYPERCORRECTION', 'sub': 'CONFIDENT MISTAKES GET FIXED BEST', 'bg': '#8B5CF6'})
L(N, 'In one classroom study, students who learned through their mistakes improved by about twenty percent. And the funny part? They thought they had learned less.',
  {'kind': 'number', 'label': 'LEARNING GAIN', 'from': 0, 'to': 20, 'unit': '%', 'sub': 'LEARNING FROM MISTAKES', 'source': 'Huesler & Metcalfe, 2012', 'bg': '#1B1F3B'})
L(N, "There's even a name for messing up on purpose to learn. The derring effect. Your power is just that, turned all the way up.",
  S('cell', 'medium', [C('you', 'bars', 'camera', 'smug', 'flex')], subject='you', words=[W('derring', 'DERRING EFFECT', 'violet')]))
L(N, 'So for the next three weeks, you lose. At everything.',
  {'kind': 'stamp', 'text': 'LOSING MONTAGE', 'bg': '#FF5A5F'})
L(N, 'You lose at basketball. Badly.',
  S('yard', 'medium', [C('hooper', 'court', 'you', 'happy', 'armsUp'), C('you', 'court2', 'hooper', 'sad')], subject='you', location='THE YARD · DAY 6'),
  spine={'LEVEL': {'value': 7, 'at': cue('badly')}, 'HP': {'value': 72, 'at': cue('badly')}})
L(N, 'You lose a push-up contest to Dex. You lose a race to the showers. You lose an argument with a vending machine.',
  S('cell', 'medium', [C('dex', 'cellmate', 'you', 'happy', 'flex'), C('you', 'bunk', 'dex', 'sad', 'down')], subject='dex', location='CELL C-14 · DAY 8'),
  S('cell', 'wide', [C('you', 'hall_l', None, 'angry', walkTo='hall_r')], at=cue('race')),
  spine={'LEVEL': {'value': 8, 'at': cue('vending')}, 'HP': {'value': 64, 'at': cue('showers')}})
L(N, 'You lose a staring contest to Officer Reyes. She has not blinked since twenty nineteen.',
  S('cell', {'from': {'pos': [1.7, 1.6, 3.4], 'target': [1.7, 1.15, -1.0]}, 'to': {'pos': [1.7, 1.6, 2.9], 'target': [1.7, 1.15, -1.0]}}, [C('you', 'hall', 'reyes', 'shocked'), C('reyes', 'guard', 'you', 'neutral')], location='CELL BLOCK C · DAY 9'),
  spine={'LEVEL': {'value': 9, 'at': cue('reyes')}})
L(N, 'You lose at chess, forty times in a row, to a man named Slick.',
  S('mess', 'medium', [C('slick', 'across', 'you', 'smug', 'point'), C('you', 'seat', 'slick', 'worried', 'sit')], subject='slick', location='MESS HALL · DAY 14',
    intro={'name': 'SLICK', 'role': 'CHESS HUSTLER', 'trait': 'NEVER LOST A GAME', 'stat': 'OWES 30 PEOPLE COOKIES', 'score': 6}),
  spine={'LEVEL': {'value': 15, 'at': cue('forty')}})
L('slick', "Checkmate. Again. That's forty in a row, champ. You want to make it forty-one?",
  S('mess', 'close', [C('slick', 'across', 'camera', 'smug')], subject='slick', crowd={'mood': 'happy', 'lookAt': 'slick'}))
L(N, 'Yes. Yes, you do. Ding. Ding. Ding.',
  S('mess', 'close', [C('you', 'seat', 'camera', 'happy', 'sit')], subject='you', words=[W('ding#1', 'DING', 'mint', x=30, y=35), W('ding#2', 'DING', 'mint', x=50, y=28), W('ding#3', 'DING', 'mint', x=70, y=35)]),
  spine={'LEVEL': {'value': 18, 'at': cue('ding#3')}})
L(N, 'Your level keeps going up. Your health keeps going down. You are covered in bruises, and everyone in the block thinks you have lost your mind.',
  S('yard', 'wide', [C('you', 'center', 'camera', 'worried'), C('hooper', 'court', 'you', 'shocked')], crowd={'mood': 'shocked', 'lookAt': 'you'}),
  spine={'HP': {'value': 41, 'at': cue('bruises')}})
L('reyes', 'Let me guess. You fell down the stairs again.',
  S('cell', 'medium', [C('reyes', 'guard', 'you', 'neutral', 'point'), C('you', 'hall', 'reyes', 'worried')], subject='reyes'))
L(N, 'Eleven times this week, officer. They are very dangerous stairs.',
  S('cell', 'close', [C('you', 'hall', 'camera', 'worried', 'shrug')], subject='you'))
L('reyes', 'We are on the ground floor.',
  S('cell', 'close', [C('reyes', 'guard', 'camera', 'neutral')], subject='reyes'))

# ---------------- CH 3 ----------------
chapter(3, 'Too strong to lose')
L(N, 'Week four. Level thirty.',
  S('yard', 'low', [C('you', 'pit', 'camera', 'smug', 'flex')], subject='you', location='THE YARD · DAY 28'),
  spine={'LEVEL': {'value': 30, 'at': cue('thirty')}, 'HP': 90})
L(N, 'Your bruises heal overnight now. You pick up the weight bench. Not the weights. The whole bench.',
  S('yard', 'medium', [C('you', 'bench', 'camera', 'smug', 'armsUp')], subject='you', words=[W('bench#2', 'THE WHOLE BENCH', 'yellow')], crowd={'mood': 'shocked', 'lookAt': 'you'}))
L(N, 'And that is when you run into a problem nobody warned you about.',
  S('yard', 'close', [C('you', 'bench', 'camera', 'worried')], subject='you'))
L(N, 'Nobody can beat you anymore.', {'kind': 'stamp', 'text': 'NOBODY CAN BEAT YOU', 'sub': 'THE NERF KICKS IN'})
L(N, 'You ask Pip for a rematch. He takes one look at you, and sits right back down.',
  S('mess', 'medium', [C('pip', 'table2', 'you', 'worried', 'sit'), C('you', 'center', 'pip', 'happy', 'guard')], subject='pip'))
L('pip', "Nope. I'm eighty-one, kid. I'd like to see eighty-two.",
  S('mess', 'close', [C('pip', 'table2', 'camera', 'worried', 'sit')], subject='pip'))
L(N, "Dex won't arm wrestle you. Slick won't play chess with you. The basketball guys suddenly can't hear you.",
  S('yard', 'wide', [C('you', 'center', 'hooper', 'sad', 'shrug'), C('hooper', 'court', 'camera', 'neutral')], crowd={'mood': 'worried', 'lookAt': 'you'}))
L(N, "And here's the worst part. Winning does nothing. No ding. No level. You are stuck.",
  {'kind': 'stamp', 'text': 'WIN = 0 XP', 'bg': '#FF5A5F'})
L('dex', "So lose at something you're bad at. And no offense, bro, but you're bad at a lot of stuff.",
  S('cell', 'medium', [C('dex', 'cellmate', 'you', 'happy', 'shrug'), C('you', 'bunk', 'dex', 'neutral')], subject='dex', location='CELL C-14 · NIGHT'))
L(N, 'Dex has a point.',
  S('cell', 'close', [C('you', 'bunk', 'camera', 'smug')], subject='you'))
L(N, 'So you join the knitting club, and lose to a man named Hammer. Ding.',
  S('mess', 'medium', [C('hammer', 'across', 'camera', 'happy', 'holdUp'), C('you', 'seat', 'hammer', 'sad', 'sit')], subject='hammer', location='KNITTING CLUB · TUESDAY'),
  spine={'LEVEL': {'value': 31, 'at': cue('ding')}})
L(N, 'You enter the cooking contest. Your mystery loaf loses to a different mystery loaf. Ding.',
  S('mess', 'medium', [C('you', 'line', 'camera', 'sad'), C('hammer', 'line2', 'camera', 'happy', 'armsUp')], subject='you', words=[W('loaf#2', 'LOAF VS LOAF', 'orange')]),
  spine={'LEVEL': {'value': 32, 'at': cue('ding')}})
L(N, "You try out for the prison choir. They don't even let you finish. Ding, ding.",
  S('mess', 'wide', [C('you', 'center', 'camera', 'happy', 'armsUp')], crowd={'mood': 'shocked', 'lookAt': 'you'}),
  spine={'LEVEL': {'value': 34, 'at': cue('ding#2')}})
L('slick', 'Listen, champ. Business idea. You pick fights, you lose, I take bets on how fast. Fifty-fifty.',
  S('mess', 'ots', [C('you', 'center', 'slick', 'neutral'), C('slick', 'table2', 'you', 'smug', 'point')], subject='slick', over='you'))
L(N, 'You say no. Mostly because Slick still owes thirty people cookies.',
  S('mess', 'close', [C('you', 'center', 'camera', 'smug')], subject='you', words=[W('cookies', 'OWES 30 COOKIES', 'orange')]))
L(N, 'But these are baby levels. To really grow, you need a real loss. Against someone stronger than you.',
  S('yard', 'close', [C('you', 'fence', 'camera', 'neutral', gaze=[0.5, 0])], subject='you'))
L(N, 'And there is only one person left.',
  S('yard', 'low', [C('tank', 'court', 'camera', 'angry', 'guard')], subject='tank', crowd=False))

# ---------------- CH 4 ----------------
chapter(4, 'The yard boss')
L(N, 'Everybody pays Tank. Cookies. Stamps. Ramen. He runs the yard, the weight pit, and the good table in the mess hall.',
  S('yard', 'medium', [C('tank', 'court', 'camera', 'smug', 'flex')], subject='tank',
    intro={'name': 'TANK', 'role': 'YARD BOSS', 'trait': 'UNDEFEATED FOR 12 YEARS', 'stat': 'BENCH: 405 LBS', 'score': 10}))
L(N, 'He has not lost a fight in twelve years. Which makes him perfect.',
  S('yard', 'low', [C('tank', 'court', 'camera', 'angry', 'guard')], subject='tank', words=[W('perfect', 'PERFECT.', 'mint')]))
L('pip', 'Tank? He has been here longer than the paint. Folks say he was a pro boxer once. Lost one fight on live TV, and never lost again.',
  S('mess', 'medium', [C('pip', 'table2', 'camera', 'neutral', 'sit'), C('you', 'center', 'pip', 'neutral')], subject='pip'))
L(N, 'Interesting. Tank knows exactly how much one loss can change a person.',
  S('yard', 'close', [C('tank', 'court', 'camera', 'neutral')], subject='tank', crowd=False))
L(N, 'You walk straight across the yard. Everybody stops. Even the basketball stops bouncing.',
  S('yard', 'wide', [C('you', 'gate', None, 'smug', walkTo='fight_a'), C('tank', 'fight_b', 'you', 'angry')], crowd={'mood': 'shocked', 'lookAt': 'you'}))
L('tank', 'You lost, little man? This is the wrong side of the yard.',
  S('yard', 'ots', [C('you', 'fight_a', 'tank', 'smug'), C('tank', 'fight_b', 'you', 'angry')], subject='tank', over='you'))
L(N, 'Not yet. But you are hoping to be.',
  S('yard', 'close', [C('you', 'fight_a', 'camera', 'smug')], subject='you'))
L(N, 'So you tell him the truth. You want to fight him. And you want him to win.',
  S('yard', 'medium', [C('you', 'fight_a', 'tank', 'happy', 'guard'), C('tank', 'fight_b', 'you', 'shocked')], subject='tank'))
L('tank', 'Hold on. You want me to beat you up. On purpose.',
  S('yard', 'close', [C('tank', 'fight_b', 'camera', 'shocked')], subject='tank'))
L(N, 'You nod. Very enthusiastically.',
  S('yard', 'close', [C('you', 'fight_a', 'camera', 'happy')], subject='you'))
L('tank', 'Get outta here, weirdo.',
  S('yard', 'medium', [C('tank', 'fight_b', 'you', 'angry', 'point'), C('you', 'fight_a', 'tank', 'sad')], subject='tank'))
L(N, 'His crew laughs. The whole yard laughs. And you feel nothing. Because getting laughed at is not losing. You checked.',
  S('yard', 'wide', [C('you', 'fight_a', 'camera', 'neutral'), C('tank', 'fight_b', 'you', 'happy')], crowd={'mood': 'happy', 'lookAt': 'you'}))
L(N, 'But you keep coming back. Every day. Same spot. Same question.',
  S('yard', 'wide', [C('you', 'fight_a', 'tank', 'happy', 'guard'), C('tank', 'fight_b', 'you', 'angry')], location='THE YARD · DAY 40'),
  S('yard', 'wide', [C('you', 'fight_a', 'tank', 'happy', 'guard'), C('tank', 'fight_b', 'camera', 'sad')], location='THE YARD · DAY 43', at=cue('spot')))
L(N, 'On day forty-two, he throws a basketball at your head. It bounces off. The basketball loses.',
  S('yard', 'medium', [C('you', 'fight_a', 'camera', 'smug'), C('tank', 'fight_b', 'you', 'shocked', 'point')], subject='you', words=[W('loses', 'BALL: 0  YOU: 1', 'coral')]))
L(N, 'By day forty-four, the whole block is taking bets on what you will do next. Slick is taking the bets.',
  S('mess', 'medium', [C('slick', 'center', 'camera', 'happy', 'armsUp')], subject='slick', crowd={'mood': 'happy', 'lookAt': 'slick'}))
L(N, 'And on day forty-five, Tank does something you did not see coming.',
  S('yard', 'close', [C('tank', 'fight_b', 'camera', 'neutral')], subject='tank', crowd=False))

# ---------------- CH 5 ----------------
chapter(5, 'The refusal')
L(N, 'He sits down across from you at lunch. Quiet. Calm. And he slides you his own mystery loaf.',
  S('mess', 'medium', [C('you', 'seat', 'tank', 'shocked', 'sit'), C('tank', 'across', 'you', 'neutral', 'sit')], subject='tank', location='MESS HALL · DAY 45', crowd={'mood': 'shocked', 'lookAt': 'tank'}))
L('tank', "I've been watching you. Pip. Slick. The knitting club. You lose, and the next morning, you're bigger.",
  S('mess', 'ots', [C('you', 'seat', 'tank', 'worried', 'sit'), C('tank', 'across', 'you', 'smug', 'sit')], subject='tank', over='you'))
L(N, 'He figured it out.', {'kind': 'stamp', 'text': 'HE KNOWS'})
L('tank', 'So here is how I see it. If I beat you, you get stronger than me. If you beat me, I lose my yard. Either way, I lose.',
  S('mess', 'close', [C('tank', 'across', 'camera', 'smug', 'sit')], subject='tank'))
L('tank', "So I'm not fighting you. Not today. Not ever.",
  S('mess', 'close', [C('tank', 'across', 'camera', 'angry', 'sit')], subject='tank', words=[W('ever', 'NOT EVER.', 'coral')]))
L(N, 'For the first time, someone refuses to beat you. And honestly, it is the smartest move anybody has made all month.',
  S('mess', 'close', [C('you', 'seat', 'camera', 'shocked', 'sit')], subject='you'))
L(N, 'Then a guard calls your name.',
  S('mess', 'wide', [C('reyes', 'door', None, 'neutral', walkTo='center'), C('you', 'seat', 'reyes', 'worried', 'sit'), C('tank', 'across', 'reyes', 'neutral', 'sit')]))
L('reyes', 'Pack your stuff. You are out tomorrow morning.',
  S('mess', 'medium', [C('reyes', 'center', 'you', 'neutral', 'point')], subject='reyes'))
L('tank', "Out there, there's people way stronger than me. Fighters. Champions. You could lose all day long.",
  S('mess', 'ots', [C('you', 'seat', 'tank', 'neutral', 'sit'), C('tank', 'across', 'you', 'smug', 'sit')], subject='tank', over='you'))
L(N, 'Ninety days. Done. Which brings us back to why you were in here in the first place.',
  S('mess', 'close', [C('you', 'seat', 'camera', 'happy', 'sit')], subject='you'))
L(N, 'You borrowed a police horse. To get to a job interview. You were still late.',
  {'kind': 'stamp', 'text': 'CRIME: BORROWED A POLICE HORSE', 'sub': 'STILL LATE TO THE INTERVIEW'})
L(N, 'That night, Dex cannot sleep.',
  S('cell', 'wide', [C('dex', 'cellmate', 'you', 'worried'), C('you', 'bunk', 'dex', 'neutral', 'sit')], location='CELL C-14 · 11:58 PM'))
L('dex', 'So you are really just gonna leave? You are level thirty-four, bro. You could run this whole place.',
  S('cell', 'close', [C('dex', 'cellmate', 'camera', 'worried')], subject='dex'))
L(N, 'He is not wrong. But running the place means winning. And for you, winning is worth exactly nothing.',
  S('cell', 'close', [C('you', 'bunk', 'camera', 'neutral', 'sit')], subject='you', words=[W('nothing', 'WIN = 0 XP', 'coral')]))
L(N, 'Level thirty-four. One night left. And two ways this can go.',
  S('cell', 'medium', [C('you', 'bars', 'camera', 'neutral', gaze=[0.4, 0.2])], subject='you', location='CELL C-14 · LAST NIGHT'))
L(N, 'Do you push Tank one last time, and force the fight before you leave? Or do you walk out tomorrow, and go find someone even stronger?',
  {'kind': 'choice', 'a': ['MAKE TANK FIGHT', 'One last night. The biggest loss in the yard.'], 'b': ['FIND SOMEONE STRONGER', 'Fighters, champions and a lot of losing.'], 'poll': True})
L(N, 'Comment A or B. Whatever wins becomes part two.',
  {'kind': 'choice', 'a': ['MAKE TANK FIGHT', 'One last night. The biggest loss in the yard.'], 'b': ['FIND SOMEONE STRONGER', 'Fighters, champions and a lot of losing.'], 'poll': True})

EP = {
    'id': 'ep01-lose-level-prison',
    'series': 'power',
    'title': 'What If You Leveled Up Every Time You LOST a Fight... in PRISON?',
    'format': 'long',
    'captions': True,
    'sources': [
        {'claim': 'Hypercorrection effect: high-confidence errors are more likely to be corrected', 'url': 'https://pubmed.ncbi.nlm.nih.gov/27648988/'},
        {'claim': 'Huesler & Metcalfe (2012): ~20% learning gain from leveraging hypercorrection; students believed they learned more in the control condition', 'url': 'https://hum.su.se/cmlink/portaler-nod/arkiv-nyheter-mm-nod/arkiv-ceul/aktuell-h%C3%B6gskolepedagogisk-forskning-arkiv/when-getting-it-wrong-actually-helps-1.615176'},
        {'claim': 'Derring effect: deliberately committing and correcting errors enhances learning', 'url': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9902256'},
    ],
    'spine': [
        {'key': 'LEVEL', 'label': 'LEVEL', 'side': 'left', 'start': 1},
        {'key': 'HP', 'label': 'HEALTH', 'unit': '%', 'side': 'right', 'start': 100, 'warnBelow': 45},
    ],
    'cast': CAST,
    'voices': VOICES,
    'lines': LINES,
}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'episode.json')
json.dump(EP, open(out, 'w'), indent=1)
words = sum(len(l['text'].split()) for l in LINES)
print(f'{len(LINES)} lines, {words} words -> {out}')
