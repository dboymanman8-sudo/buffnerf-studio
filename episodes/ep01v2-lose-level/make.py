"""EP01 (v2, new formula + new look): What If You Leveled Up Every Time You LOST a Fight... in PRISON?
One narrator (Jay). Counter: LEVEL 1 -> 100 (+ LOSSES). Run: python3 episodes/ep01v2-lose-level/make.py
"""
import json, os, re

OR = '#FF8A3D'
def jump(skin, hair, hairColor='#1c1512', **k):
    return {'shirt': OR, 'pants': OR, 'skin': skin, 'hair': hair, 'hairColor': hairColor, **k}

CAST = {
    'you': {'look': {'shirt': '#FFD23F'}},
    'pip': {'name': 'Pip', 'look': {**jump('#e8b48f', 'bald', '#d9d9d9', beard=True, glasses=True), 'old': True}, 'scale': 0.88},
    'dex': {'name': 'Dex', 'look': {**jump('#5a3a22', 'bald', '#111111'), 'beanie': '#47E1D0', 'tank': '#f4f1ea'}},
    'slick': {'name': 'Slick', 'look': {**jump('#f1c9a5', 'side', '#a0662f'), 'build': 'slim', 'shades': True, 'chain': True, 'toothpick': True}},
    'tank': {'name': 'Tank', 'look': {**jump('#6b4226', 'buzz', '#1a1a1a', beard=True), 'build': 'huge', 'scar': True, 'tank': '#FF8A3D'}, 'scale': 1.15},
    'reyes': {'name': 'Officer Reyes', 'look': {'shirt': '#2f4a7a', 'pants': '#1b1f3b', 'skin': '#8d5524', 'hair': 'bun', 'hairColor': '#111111', 'cap': '#1b1f3b', 'girl': True}},
    'hammer': {'look': {**jump('#d9a77c', 'buzz', '#6b4a2b', beard=True, glasses=True), 'build': 'round'}},
    'big': {'look': jump('#c68642', 'spiky', '#2a1a10'), 'scale': 1.2},
}
JAY = 'tMvyQtpCVQ0DkixuYm6J'

def C(id, mark, face=None, mood=None, pose=None, walkTo=None, gaze=None):
    d = {'id': id, 'mark': mark}
    for k, v in (('face', face), ('mood', mood), ('pose', pose), ('walkTo', walkTo), ('gaze', gaze)):
        if v is not None: d[k] = v
    return d

def S(set, cam, cast, subject=None, over=None, crowd=None, location=None, at=None, tags=None, bubble=None, zoom=None, stamp=None, words=None, props=None):
    d = {'kind': 'scene', 'set': set, 'cam': cam, 'cast': cast}
    for k, v in (('subject', subject), ('over', over), ('crowd', crowd), ('location', location), ('at', at), ('tags', tags), ('bubble', bubble), ('zoom', zoom), ('stamp', stamp), ('words', words), ('props', props)):
        if v is not None: d[k] = v
    return d

def cue(w): return {'cue': w}
def P(kind, x, z, y=None, face=None, pose=None, scale=None, text=None):
    d = {'kind': kind, 'pos': [x, z]}
    for k, v in (('y', y), ('face', face), ('pose', pose), ('scale', scale), ('text', text)):
        if v is not None: d[k] = v
    return d
def CAM(pos, target, pos2=None):
    return {'from': {'pos': pos, 'target': target}, 'to': {'pos': pos2 or [pos[0] + (target[0] - pos[0]) * 0.08, pos[1], pos[2] + (target[2] - pos[2]) * 0.08], 'target': target}}
CHESS = [P('chess', 1.0, -1.6, y=0.78)]
CRATE = [P('crate', -0.4, -0.35)]
AWCAM = CAM([1.3, 2.6, 2.2], [-0.4, 0.95, -0.35])
BENCHCAM = CAM([-2.3, 1.9, -0.6], [-4.0, 0.7, -2.6])
TALLY = [P('tally', -2.57, -0.5, y=1.55, face=1.5708)]
HORSE = lambda pose='stand': [P('horse', 6.55, 0.75, face=3.1416, pose=pose)]
BOARD = [P('chalkboard', 1.4, -2.9, face=0.2)]
def tag(text, x, y, color='#47E1D0', at=None):
    d = {'text': text, 'x': x, 'y': y, 'color': color}
    if at: d['at'] = cue(at)
    return d
def zoom(art, label, x=72, y=50, r=175, frm=(45, 55), at=None):
    d = {'art': art, 'label': label, 'x': x, 'y': y, 'r': r, 'from': list(frm)}
    if at: d['at'] = cue(at)
    return d
def bub(text, x, y, thought=False, side='right', at=None):
    d = {'text': text, 'x': x, 'y': y, 'thought': thought, 'side': side}
    if at: d['at'] = cue(at)
    return d
def ding(at, sub=None):
    d = {'text': 'DING!', 'color': '#3DDC84', 'at': cue(at)}
    if sub: d['sub'] = sub
    return d

LINES = []
def L(text, *shots, level=None, losses=None, talker=None, sfx=None, minSeconds=None):
    line = {'n': len(LINES) + 1, 'voice': 'narrator', 'text': text, 'shots': list(shots)}
    spine = {}
    for key, v in (('LEVEL', level), ('LOSSES', losses)):
        if v is None: continue
        spine[key] = {'value': v[0], 'at': cue(v[1])} if isinstance(v, tuple) else v
    if spine: line['spine'] = spine
    if talker: line['talker'] = talker
    if sfx: line['sfx'] = sfx
    if minSeconds: line['minSeconds'] = minSeconds
    used = set(re.findall(r"'cue': '([^']+)'", repr(line)))
    if used:
        line['cues'] = {u: {'word': u.split('#')[0]} | ({'nth': int(u.split('#')[1]) - 1} if '#' in u else {}) for u in used}
    LINES.append(line)

# =============== 1 · COLD OPEN (yard, night, floodlights) ===============
L("The whole yard is silent. Three hundred inmates, one weight bench, and you, standing under the floodlights at level ninety-nine.",
  S('yard_night', 'wide', [C('you', 'bench', 0.3, 'worried'), C('tank', 'tank', 'you', 'angry', 'guard')], crowd={'mood': 'shocked', 'lookAt': 'you'}, location='THE YARD · DAY 89'),
  level=99, losses=212)
L("Across from you is Tank. Twelve years in here, and he has never lost. Not once.",
  S('yard_night', 'low', [C('tank', 'tank', 'camera', 'angry', 'guard')], subject='tank', crowd=False, tags=[tag('UNDEFEATED · 12 YEARS', 57, 30, '#FF5A5F', at='lost')]))
L("Here's the problem. If you beat him, nothing happens. But if you lose, you hit level one hundred.",
  S('yard_night', 'close', [C('you', 'bench', 'camera', 'worried')], subject='you', crowd=False, bubble=bub('Level 100…?', 56, 26, thought=True, at='hundred')))
L("And nobody, not even you, knows what level one hundred does.",
  S('yard_night', 'medium', [C('you', 'bench', 'tank', 'worried'), C('tank', 'tank', 'you', 'smug', 'guard')], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}))
L("To understand how you ended up begging the toughest man in prison to beat you up, let's rewind to day one.",
  S('yard_night', 'wide', [C('you', 'bench', 0.3, 'worried'), C('tank', 'tank', 'you', 'angry', 'guard')], crowd={'mood': 'shocked', 'lookAt': 'you'}),
  {'kind': 'title', 'at': cue('rewind'), 'lines': ['WHAT IF YOU LEVELED UP', 'EVERY TIME YOU LOST?'], 'stamp': 'IN PRISON'},
  level=(1, 'rewind'), losses=(0, 'rewind'))

# =============== 2 · NORMAL LIFE (mess hall, morning) ===============
L("Day one. You're doing ninety days for something very dumb. You borrowed a police horse to get to a job interview.",
  S('mess_am', 'wide', [C('you', 'door', None, 'worried', walkTo='me')], crowd={'lookAt': 'you'}, location='MESS HALL · DAY 1 · 7:02 AM'),
  S('mess_am', 'medium', [C('you', 'me', 'camera', 'worried', 'sit')], subject='you', at=cue('borrowed'), zoom=zoom('horseRide', 'FLASHBACK', frm=(44, 40), at='borrowed')))
L("You were still late.",
  S('mess_am', 'close', [C('you', 'me', 'camera', 'sad', 'sit')], subject='you', crowd=False, tags=[tag('CRIME: BORROWED A POLICE HORSE', 56, 34, '#FF5A5F')]))
L("And physically? You are the most average person in the building.",
  S('mess_am', 'medium', [C('you', 'me', 'camera', 'neutral', 'sit')], subject='you'))
L("You can't open a ketchup packet without your teeth.",
  S('mess_am', 'medium', [{**C('you', 'me', 'camera', 'angry', 'holdUp', gaze=[0.3, 0.2]), 'prop': 'packet'}], subject='you', crowd=False, tags=[tag('WEAK GRIP', 60, 66, '#FF5A5F')]), talker=None)
L("You can't do a single pull-up. And two flights of stairs leave you breathing like you just ran a marathon.",
  S('yard_day', 'medium', [C('you', 'pullbar', 'camera', 'worried', 'hang')], subject='you', crowd=False, tags=[tag('0 PULL-UPS', 60, 30, '#FF5A5F')]),
  S('yard_day', 'medium', [C('you', 'stairs_top', 'camera', 'sad', 'tired')], subject='you', crowd=False, at=cue('stairs'), tags=[tag('OUT OF BREATH', 60, 34, '#FF5A5F', at='breathing')]))
L("So your plan is simple. Keep your head down. Eat your mystery loaf. Talk to nobody.",
  S('mess_am', 'close', [C('you', 'me', 'camera', 'neutral', 'sit', gaze=[0, -0.4])], subject='you', crowd=False, tags=[tag('MYSTERY LOAF', 60, 66, '#FF8A3D', at='loaf')]))

# =============== 3 · FIRST TICK ===============
L("Then an old man sits down across from you. His name is Pip. He's eighty-one, and he wants your tray.",
  S('mess_am', 'medium', [C('you', 'me', 'pip', 'worried', 'sit'), C('pip', 'aisle', None, 'smug', walkTo='opp')], subject='pip'),
  S('mess_am', 'close', [C('pip', 'opp', 'camera', 'smug', 'point')], subject='pip', crowd=False, at=cue('pip'), tags=[tag('PIP · AGE 81', 58, 30, '#47E1D0')], bubble=bub('Nice tray, kid.', 60, 22, at='tray')), talker=None)
L("You figure you can take him. You cannot take him.",
  S('mess_am', 'close', [C('you', 'me', 'camera', 'smug', 'sit')], subject='you', crowd=False),
  S('mess_am', 'close', [C('you', 'me', 'camera', 'shocked', 'sit')], subject='you', crowd=False, at=cue('cannot')))
L("One flick to the forehead, and you're on the floor staring at the ceiling, while Pip eats your breakfast.",
  S('mess_am', 'medium', [C('pip', 'opp', 'you', 'smug', 'flick'), C('you', 'me', 'pip', 'shocked', 'sit')], subject='pip', crowd=False),
  S('mess_am', 'high', [C('you', 'floor', None, 'shocked', 'down'), {**C('pip', 'center', 'camera', 'happy', 'holdUp'), 'prop': 'tray'}], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}, at=cue('floor')),
  losses=(1, 'flick'), sfx=[{'at': cue('flick'), 'tag': 'bump'}])
L("And then you hear it.",
  S('mess_am', 'close', [C('you', 'floor', None, 'shocked', 'down')], subject='you', crowd=False))
L("Ding.",
  S('mess_am', 'medium', [C('you', 'floor', None, 'shocked', 'down')], subject='you', crowd=False, stamp=ding('ding', 'LEVEL 2')),
  level=(2, 'ding'), minSeconds=1.8, sfx=[{'at': 'start', 'tag': 'tick'}])
L("The next morning, you grab a ketchup packet, and it just opens. No teeth. Your forearms feel tight, like they've been training all night.",
  S('mess_am', 'medium', [{**C('you', 'me', 'camera', 'shocked', 'holdUp', gaze=[0.3, 0.2]), 'prop': 'packet'}], subject='you', crowd=False, location='DAY 2 · 7:05 AM', bubble=bub('Wait… what?', 38, 26, thought=True, side='left', at='opens')),
  S('mess_am', 'medium', [C('you', 'me', 'camera', 'happy', 'flex')], subject='you', crowd=False, at=cue('forearms'), zoom=zoom('forearm', '+12% GRIP', frm=(42, 52), at='forearms')))
L("And here's the crazy part. Grip strength is one of the best health signals doctors have.",
  S('mess_am', 'medium', [C('you', 'me', 'camera', 'happy', 'flex')], subject='you', crowd=False, zoom=zoom('grip', 'REAL SCIENCE', frm=(42, 52), at='grip')))
L("In a study of almost one hundred and forty thousand adults across seventeen countries, a weaker grip predicted early death better than blood pressure did.",
  S('yard_day', 'wide', [C('you', 'center', 'camera', 'neutral')], crowd=False, tags=[tag('140,000 ADULTS · 17 COUNTRIES', 8, 20, '#FFD23F', at='adults'), tag('BETTER THAN BLOOD PRESSURE', 8, 30, '#3DDC84', at='blood')]))
L("One loss to a grandpa, and your body is already better at staying alive.",
  S('mess_am', 'close', [C('pip', 'opp2', 'camera', 'smug', 'sit')], subject='pip', crowd=False, bubble=bub('You\'re welcome.', 60, 24, at='grandpa'), tags=[tag('PIP', 40, 70, '#47E1D0')]))

# =============== 4 · THE RULES (cell, night) ===============
L("That night, your cellmate Dex won't stop talking. Dex swears he's innocent, does four hundred push-ups a night, and is the only person in here who's nice to you.",
  S('cell_n', 'wide', [C('you', 'bunk', 'dex', 'neutral', 'sit'), C('dex', 'dex', 'you', 'happy', 'point')], location='CELL C-14 · 10:40 PM'),
  S('cell_n', CAM([1.6, 1.3, 1.5], [-0.2, 0.35, -0.1]), [C('dex', 'center', -1.57, 'happy', 'pushup')], at=cue('innocent'), tags=[tag('DEX · YOUR CELLMATE', 58, 26), tag('400 PUSH-UPS A NIGHT', 58, 36, '#FFD23F', at='push-ups')]), talker='dex')
L("So you run experiments on him.",
  S('cell_n', 'close', [C('you', 'bunk', 'camera', 'smug', 'sit')], subject='you', bubble=bub('Science time.', 38, 24, thought=True, side='left')))
L("Test one. You arm wrestle Dex and let him win on purpose. Nothing. No ding. Faking it doesn't count.",
  S('cell_n', AWCAM, [C('you', 'aw_a', None, 'smug', 'wrestleLose'), C('dex', 'aw_b', None, 'happy', 'wrestle')], props=CRATE, tags=[tag('FAKE LOSS', 30, 26, '#FF5A5F', at='purpose')]),
  S('cell_n', 'close', [C('you', 'bunk', 'camera', 'sad', 'sit')], subject='you', at=cue('nothing'), stamp={'text': 'FAKE LOSS = 0 XP', 'color': '#FF5A5F', 'at': cue('faking')}))
L("Test two. You try your absolute hardest, and Dex still slams your hand into the bunk.",
  S('cell_n', AWCAM, [C('you', 'aw_a', None, 'angry', 'wrestleLose'), C('dex', 'aw_b', None, 'smug', 'wrestle')], props=CRATE),
  losses=(2, 'slams'), sfx=[{'at': cue('slams'), 'tag': 'bump'}])
L("Ding. Level three.",
  S('cell_n', 'close', [C('you', 'bunk', 'camera', 'happy', 'sit')], subject='you', stamp=ding('ding', 'LEVEL 3')),
  level=(3, 'ding'), minSeconds=1.8)
L("So that's the rule. You have to really try, and you still have to lose.",
  S('cell_n', 'medium', [C('you', 'center', 'camera', 'smug', 'flex')], subject='you', tags=[tag('RULE: REALLY TRY', 58, 30, '#3DDC84', at='try'), tag('…AND STILL LOSE', 58, 40, '#FF5A5F', at='lose')]))
L("Most people think losing makes you weaker. Wrong.",
  S('cell_n', 'close', [C('you', 'center', 'camera', 'smug')], subject='you', stamp={'text': 'WRONG.', 'color': '#FF5A5F', 'at': cue('wrong')}))
L("Psychologists call it the hypercorrection effect. When you're sure you're right and turn out to be wrong, you're more likely to fix that mistake for good.",
  S('cell_n', 'medium', [C('you', 'center', 'camera', 'neutral')], subject='you', zoom=zoom('brain', 'HYPERCORRECTION', frm=(44, 38), at='hypercorrection')))
L("In one classroom study, students who learned through their mistakes improved by about twenty percent. And they thought they'd learned less.",
  S('cell_n', 'medium', [C('dex', 'dex', 'camera', 'shocked')], subject='dex', zoom=zoom('study', 'ONE CLASSROOM STUDY', x=28, frm=(48, 40), at='students')))
L("There's even a name for messing up on purpose so you learn faster. The derring effect. Researchers found that making mistakes deliberately, and then fixing them, can boost learning.",
  S('cell_n', 'medium', [C('you', 'center', 'camera', 'smug')], subject='you', tags=[tag('THE DERRING EFFECT', 58, 30, '#8B5CF6', at='derring')]))
L("Your power is just that, turned all the way up.",
  S('cell_n', 'low', [C('you', 'center', 'camera', 'smug', 'flex')], subject='you'))

# =============== 5 · THE FUN PART ===============
L("Once you know the rules, losing becomes the best part of your day.",
  S('yard_day', 'wide', [C('you', 'center', 0.4, 'happy', 'armsUp')], location='THE YARD · DAY 9'))
L("You lose a race to the showers. A staring contest with Officer Reyes. An argument with a vending machine.",
  S('yard_day', CAM([0.5, 2.2, 6.0], [1.5, 0.9, 0.0]), [C('dex', 'fight_a', None, 'happy', 'run', walkTo='gate'), C('you', 'center', None, 'angry', 'run', walkTo='court2')], crowd=False),
  S('cell_n', 'medium', [C('you', 'center', 'reyes', 'shocked'), C('reyes', 'bars', 'you', 'neutral')], subject='reyes', at=cue('staring'), tags=[tag('REYES HAS NOT BLINKED', 56, 30, '#FF5A5F')]),
  S('mess_am', CAM([-4.4, 1.7, 4.9], [-6.9, 1.15, 2.4]), [C('you', 'vending', None, 'angry', 'point')], crowd=False, at=cue('argument'), bubble=bub('Give me my chips!', 62, 26, at='argument')),
  losses=(9, 'machine'))
L("Ding. Ding. Ding. Level ten.",
  S('mess_am', 'medium', [C('you', 'line', 'camera', 'happy', 'flex')], subject='you', crowd=False, stamp=ding('ten', 'LEVEL 10')),
  level=(10, 'ten'))
L("The next morning, a tray slides off the counter. You catch it before it hits the floor, without even looking.",
  S('mess_am', 'medium', [{**C('you', 'line2', 'camera', 'smug', 'catch', gaze=[-0.6, 0]), 'prop': 'tray'}], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}, bubble=bub('Whoa.', 62, 30, at='catch')))
L("The average person reacts to something they see in about a quarter of a second. Fighter pilots and Formula One drivers get down to around a tenth.",
  S('mess_am', 'medium', [{**C('you', 'line2', 'camera', 'smug', 'catch'), 'prop': 'tray'}], subject='you', crowd=False, zoom=zoom('stopwatch', 'REACTION TIME', frm=(44, 48), at='quarter')))
L("You're getting there, one loss at a time.",
  S('mess_am', 'close', [C('you', 'line2', 'camera', 'happy')], subject='you', crowd=False))
L("Word gets around. Slick starts a betting pool on how fast you'll lose each fight. You lose so fast, Slick gets rich.",
  S('mess_am', 'medium', [{**C('slick', 'center', 'camera', 'happy', 'holdUp'), 'prop': 'cash'}], subject='slick', crowd={'mood': 'happy', 'lookAt': 'slick'}, tags=[tag('BETTING POOL: OPEN', 56, 28, '#FFD23F', at='pool')]))
L("Level eighteen. You lose forty games of chess in a row to a hustler named Slick.",
  S('mess_am', 'medium', [C('slick', 'opp2', 'you', 'smug', 'chess'), C('you', 'me2', 'slick', 'worried', 'chess')], subject='slick', props=CHESS, tags=[tag('SLICK · NEVER LOST A GAME', 56, 28, '#FFD23F')]),
  level=(18, 'eighteen'), losses=(48, 'forty'))
L("Forty-one, champ? he grins. Yes. Yes, you do. Ding, ding, ding.",
  S('mess_am', 'close', [C('slick', 'opp2', 'camera', 'happy', 'chess')], subject='slick', crowd=False, props=CHESS, bubble=bub('Forty-one, champ?', 60, 22)),
  S('mess_am', 'close', [C('you', 'me2', 'camera', 'happy', 'chess')], subject='you', crowd=False, props=CHESS, at=cue('yes'), stamp=ding('ding#3', 'LEVEL 21')),
  level=(21, 'ding#3'), losses=(51, 'ding#3'), talker='slick')
L("Level twenty-five. Remember the pull-up? You jump to the bar in the yard and do thirty in a row.",
  S('yard_day', 'medium', [C('you', 'pullbar', 'camera', 'smug', 'pullup')], subject='you', tags=[tag('30 PULL-UPS', 60, 30, '#3DDC84', at='thirty')], location='THE YARD · DAY 23'),
  level=(25, 'twenty-five'))
L("The basketball game stops. Dex drops his ball. Bro, he whispers. Since when?",
  S('yard_day', 'medium', [C('dex', 'court', 'camera', 'shocked')], subject='dex', crowd=False, props=[P('ball', 3.95, -0.95)], bubble=bub('Bro… since when?', 60, 24, at='whispers')), talker='dex')
L("Level thirty. A guy twice your size shoves you into a wall during lunch, and you just stay standing.",
  S('mess_am', 'medium', [C('big', 'center', 'you', 'angry', 'punch'), C('you', 'aisle', 'big', 'smug', 'guard')], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}),
  level=(30, 'thirty'), losses=(70, 'thirty'), sfx=[{'at': cue('shoves'), 'tag': 'bump'}])
L("Your bones feel solid, like they've been reinforced overnight.",
  S('mess_am', 'close', [C('you', 'aisle', 'camera', 'smug')], subject='you', crowd=False, zoom=zoom('bone', 'BONE DENSITY', frm=(44, 50), at='bones')))
L("That's real too. It's called Wolff's law. Bones remodel themselves to handle whatever loads you put on them. It's why weightlifters often have denser bones.",
  S('yard_day', 'medium', [C('you', 'bench', 'camera', 'happy', 'armsUp')], subject='you', crowd=False, tags=[tag("WOLFF'S LAW", 58, 30, '#FFD23F', at="wolff's"), tag('WEIGHTLIFTERS: DENSER BONES', 58, 40, '#3DDC84', at='weightlifters')]))
L("Your body is just doing it ten times faster.",
  S('yard_day', 'close', [C('you', 'bench', 'camera', 'smug')], subject='you', crowd=False))
L("Level forty. You lose a footrace around the yard to a guy who runs every single morning.",
  S('yard_day', CAM([0.5, 2.2, 6.0], [1.5, 0.9, 0.0]), [C('big', 'fight_a', None, 'happy', 'run', walkTo='gate'), C('you', 'center', None, 'angry', 'run', walkTo='court2')], crowd=False, location='THE YARD · DAY 31'),
  level=(40, 'forty'), losses=(94, 'footrace'))
L("And the stairs? You take them two at a time, all the way up, and you're not even breathing hard.",
  S('yard_day', 'medium', [C('you', 'stairs_top', 'camera', 'happy', 'flex')], subject='you', crowd=False, tags=[tag('STAIRS: EASY', 60, 30, '#3DDC84', at='stairs')]))
L("That's your lungs and heart adapting. In one study, six weeks of hard training raised people's maximum oxygen use by about twenty percent.",
  S('cell_n', 'medium', [C('you', 'center', 'camera', 'happy')], subject='you', zoom=zoom('lungs', 'VO2 MAX', frm=(44, 50), at='lungs')))
L("Level fifty. You lose a sparring match so badly that the whole yard winces. And you get up laughing.",
  S('yard_day', 'medium', [C('big', 'fight_b', 'you', 'smug', 'guard'), C('you', 'fight_a', 'big', 'happy', 'down')], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}),
  S('yard_day', 'close', [C('you', 'fight_a', 'camera', 'happy')], subject='you', crowd=False, at=cue('laughing')),
  level=(50, 'fifty'), losses=(121, 'sparring'), sfx=[{'at': cue('badly'), 'tag': 'bump'}])
L("Scientists found that athletes can stand a lot more pain than everyone else, even though they feel it start at the same point. You're turning into one.",
  S('yard_day', 'medium', [C('you', 'fight_a', 'camera', 'smug', 'flex')], subject='you', crowd=False, zoom=zoom('pain', 'PAIN TOLERANCE', frm=(44, 48), at='pain')))
L("You stop dreading the yard. You start looking forward to it. Every bruise is a level, and every level is better than the last.",
  S('yard_day', 'wide', [C('you', 'center', 0.3, 'happy', 'armsUp'), C('dex', 'court', 'you', 'happy', 'armsUp')]))

# =============== 6 · THE TURN (cell, night) ===============
L("Then comes day forty-eight. You're level sixty, and you lose a sparring match on purpose. And nothing happens.",
  S('cell_n', 'wide', [C('you', 'bunk', 'camera', 'neutral', 'sit')], location='CELL C-14 · DAY 48'),
  level=(60, 'sixty'))
L("Because your opponent didn't win. He tapped out.",
  S('yard_day', 'medium', [C('big', 'fight_b', 'you', 'worried', 'holdUp'), C('you', 'fight_a', 'big', 'shocked')], subject='big', crowd=False, bubble=bub('I give up!', 60, 22, at='tapped')))
L("That's when it hits you. Nobody in this prison can beat you anymore.",
  S('cell_n', 'close', [C('you', 'bunk', 'camera', 'worried', 'sit')], subject='you', stamp={'text': 'NOBODY CAN BEAT YOU', 'color': '#FF5A5F', 'at': cue('nobody')}))
L("And if nobody can beat you, you can never level up again.",
  S('cell_n', 'medium', [C('you', 'bunk', 'camera', 'sad', 'sit')], subject='you', bubble=bub('…uh oh.', 38, 26, thought=True, side='left')))
L("Pip won't arm wrestle you. I'm eighty-one, kid, he says. I'd like to see eighty-two.",
  S('mess_am', 'close', [C('pip', 'opp', 'camera', 'worried', 'sit')], subject='pip', crowd=False, bubble=bub("I'd like to see 82.", 60, 24, at='eighty-two')), talker='pip')
L("Slick won't play chess with you. Even the basketball guys suddenly can't hear you.",
  S('mess_am', 'medium', [C('slick', 'opp2', 0.0, 'worried', 'shrug'), C('you', 'me2', 'slick', 'sad', 'chess')], subject='slick', props=CHESS),
  S('yard_day', 'wide', [C('you', 'center', 'camera', 'sad', 'shrug')], crowd={'mood': 'worried', 'lookAt': 'you'}, at=cue('basketball')))
L("You're the strongest person in the building, and you've never felt more stuck.",
  S('cell_n', 'medium', [C('you', 'bars', 'camera', 'sad')], subject='you'))

L("And there's one name everybody whispers. Tank. Pip tells you the story over breakfast.",
  S('mess_am', 'medium', [C('pip', 'opp2', 'camera', 'neutral', 'sit'), C('you', 'me2', 'pip', 'neutral', 'sit')], subject='pip'))
L("Tank was a pro boxer once. He lost one fight on live TV, in front of millions of people, and he swore he would never lose again.",
  S('mess_am', 'close', [C('pip', 'opp2', 'camera', 'worried', 'sit')], subject='pip', crowd=False, zoom=zoom('tvbox', 'LIVE TV · 12 YEARS AGO', frm=(48, 50), at='live'), bubble=bub('Never lost since.', 60, 22, at='never')), talker='pip')
L("Twelve years later, he still hasn't. Tank isn't afraid of anyone in here. He's afraid of losing.",
  S('yard_day', 'low', [C('tank', 'court', 'camera', 'angry', 'guard')], subject='tank', crowd=False, tags=[tag('AFRAID OF: LOSING', 58, 30, '#FF5A5F', at='afraid')]))
# =============== 7 · TRYING TO FIX IT ===============
L("So you get creative. If you can't lose a fight, you'll lose at something else.",
  S('cell_n', 'close', [C('you', 'bars', 'camera', 'smug')], subject='you', bubble=bub('New plan.', 38, 24, thought=True, side='left')))
L("You join the knitting club and lose to a man named Hammer. Ding. Tiny level.",
  S('mess_am', 'medium', [{**C('hammer', 'opp2', 'you', 'happy', 'knit'), 'prop': 'knit'}, {**C('you', 'me2', 'hammer', 'sad', 'knit'), 'prop': 'knit'}], subject='hammer', location='KNITTING CLUB · TUESDAY', tags=[tag('HAMMER', 58, 30, '#FFD23F')], stamp=ding('ding', 'LEVEL 61')),
  level=(61, 'ding'), losses=(160, 'hammer'))
L("You try arm wrestling your own left hand. Nothing happens. It turns out you can't lose to yourself.",
  S('cell_n', 'close', [C('you', 'bunk', 'camera', 'angry', 'clasp')], subject='you', bubble=bub('Come ON.', 38, 24, side='left', at='nothing')))
L("You enter the cooking contest. Your mystery loaf loses to a different mystery loaf. Ding.",
  S('mess_am', 'medium', [C('you', 'line', 'camera', 'sad'), C('hammer', 'line2', 'camera', 'happy', 'armsUp')], subject='you', tags=[tag('LOAF VS LOAF', 56, 30, '#FF8A3D', at='loaf#2')], stamp=ding('ding', 'LEVEL 62')),
  level=(62, 'ding'), losses=(161, 'ding'))
L("You try out for the prison choir. They don't let you finish. Ding, ding.",
  S('mess_am', 'medium', [C('you', 'center', 'camera', 'happy', 'sing')], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}, bubble=bub('♪ LAAA ♪', 56, 40, at='choir'), stamp=ding('ding#2', 'LEVEL 64')),
  level=(64, 'ding#2'), losses=(163, 'ding'))
L("Dex watches you count your levels on the wall. Bro, he says. These are baby levels.",
  S('cell_n', CAM([0.9, 1.6, 1.9], [-1.9, 1.2, -0.6]), [C('dex', 'dex', 'you', 'worried', 'point'), C('you', 'bunk', -1.2, 'neutral', 'sit')], props=TALLY, bubble=bub('These are baby levels.', 60, 22, at='baby')), talker='dex')
L("To really grow, you need a real loss, against someone stronger than you. And there's only one person left.",
  S('cell_n', 'close', [C('dex', 'dex', 'camera', 'worried')], subject='dex'),
  S('yard_night', 'low', [C('tank', 'tank', 'camera', 'angry', 'guard')], subject='tank', crowd=False, at=cue('only')), talker='dex')

# =============== 8 · CLIMAX (yard, night) ===============
L("Tank has refused to fight you for three weeks. If he beats you, you get stronger than him. If you beat him, he loses the yard.",
  S('yard_day', 'medium', [C('tank', 'court', 'you', 'angry', 'point'), C('you', 'court2', 'tank', 'happy', 'guard')], subject='tank', location='THE YARD · DAY 66', tags=[tag('TANK · YARD BOSS', 58, 26, '#FF5A5F')]))
L("Either way, he loses.",
  S('yard_day', 'close', [C('tank', 'court', 'camera', 'smug')], subject='tank', crowd=False))
L("But Tank never said anything about a contest.",
  S('cell_n', 'close', [C('you', 'bars', 'camera', 'smug')], subject='you', bubble=bub('A contest…', 38, 24, thought=True, side='left', at='contest')))
L("So you find him in the weight pit and make him an offer. One bench press. Whoever lifts more, wins.",
  S('yard_day', 'medium', [C('you', 'pit', 'tank', 'smug', 'point'), C('tank', 'bench', 'you', 'neutral')], subject='you', location='WEIGHT PIT · DAY 67'))
L("Tank stares at you for a long time. A contest, he says. Not a fight. Fine. Everybody gets to watch me win.",
  S('yard_day', 'close', [C('tank', 'bench', 'camera', 'smug')], subject='tank', crowd=False, bubble=bub('Everybody watches me win.', 60, 22, at='everybody')), talker='tank')
L("For the next three weeks, you lose at everything you can find. Spelling bees. Push-up contests. Rock, paper, scissors with the warden's nephew. Level ninety-nine.",
  S('mess_am', 'wide', [C('you', 'center', 'camera', 'happy', 'armsUp')], crowd={'mood': 'happy', 'lookAt': 'you'}),
  S('cell_n', 'medium', [C('you', 'center', 'camera', 'smug', 'flex')], subject='you', at=cue('ninety-nine'), stamp=ding('ninety-nine', 'LEVEL 99')),
  level=(99, 'ninety-nine'), losses=(212, 'ninety-nine'))
L("So here you are, back under the floodlights. Three hundred inmates. One bench.",
  S('yard_night', 'wide', [C('you', 'bench', 0.3, 'smug'), C('tank', 'tank', 'you', 'smug', 'flex')], crowd={'mood': 'shocked', 'lookAt': 'tank'}, location='THE YARD · DAY 89'),
  level=(99, 'floodlights'), losses=(212, 'floodlights'))
L("Tank lifts four hundred and five pounds. The yard explodes.",
  S('yard_night', BENCHCAM, [C('tank', 'benchlie', None, 'happy', 'bench')], crowd={'mood': 'happy', 'lookAt': 'tank'}, tags=[tag('405 LBS', 58, 26, '#FFD23F', at='four')]),
  sfx=[{'at': cue('explodes'), 'tag': 'gasp'}])
L("Then he looks at you. And for the first time in twelve years, the toughest man in prison looks nervous. Because if you somehow beat him, everybody sees him lose.",
  S('yard_night', 'close', [C('tank', 'tank', 'camera', 'worried')], subject='tank', crowd=False))
L("You lie down, grip the bar, and give it everything you have.",
  S('yard_night', BENCHCAM, [C('you', 'benchlie', None, 'angry', 'benchFail')], crowd={'mood': 'shocked', 'lookAt': 'you'}))
L("Three hundred and ninety.",
  S('yard_night', BENCHCAM, [C('you', 'benchlie', None, 'sad', 'benchFail')], crowd={'mood': 'shocked', 'lookAt': 'you'}, tags=[tag('390 LBS', 58, 30, '#FF5A5F')]), minSeconds=1.6)
L("You lost. For real. To the strongest man in the building.",
  S('yard_night', 'medium', [C('tank', 'tank', 'you', 'shocked'), C('you', 'bench', 'tank', 'happy')], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}),
  losses=(213, 'lost'))
L("Ding.",
  S('yard_night', BENCHCAM, [C('you', 'benchlie', None, 'shocked', 'benchFail')], crowd=False, stamp=ding('ding', 'LEVEL 100')),
  level=(100, 'ding'), minSeconds=2.2, sfx=[{'at': 'start', 'tag': 'tick'}])
L("You brace yourself for something huge. Super strength. Lasers. Something.",
  S('yard_night', 'medium', [C('you', 'bench', 'camera', 'shocked', 'flex')], subject='you', crowd={'mood': 'shocked', 'lookAt': 'you'}))
L("Instead, nothing. You feel exactly the same.",
  S('yard_night', 'close', [C('you', 'bench', 'camera', 'neutral')], subject='you', crowd=False, bubble=bub('…huh?', 38, 26, thought=True, side='left', at='nothing')))
L("Then Tank sits down next to you, out of breath, and asks the question nobody has ever asked you. How do you do it?",
  S('yard_night', 'medium', [C('tank', 'bsit_b', -0.6, 'worried', 'sit'), C('you', 'bsit_a', 0.5, 'neutral', 'sit')], subject='you', crowd=False, bubble=bub('How do you do it?', 60, 22, at='how')), talker='tank')
L("How do you lose like that, and come back stronger?",
  S('yard_night', 'close', [C('tank', 'bsit_b', 'camera', 'worried', 'sit')], subject='tank', crowd=False), talker='tank')
L("So you show him. Then Pip. Then Slick. Then half the yard.",
  S('yard_day', CAM([3.6, 2.7, 3.4], [1.2, 1.0, -2.4]), [C('you', 'board', -0.5, 'happy', 'teach'), {'id': 'tank', 'pos': [0.6, -0.9], 'face': 3.0, 'mood': 'happy', 'pose': 'sit'}, {'id': 'pip', 'pos': [1.5, -0.7], 'face': 3.1, 'mood': 'happy', 'pose': 'sit'}, {'id': 'slick', 'pos': [2.4, -0.9], 'face': 3.3, 'mood': 'happy', 'pose': 'sit'}], props=BOARD, crowd=False))
L("And here's the twist. We always imagine the final level of getting stronger is never losing again. We get it completely backwards.",
  S('yard_day', 'medium', [C('you', 'center', 'camera', 'smug')], subject='you', crowd=False, stamp={'text': 'BACKWARDS.', 'color': '#FF5A5F', 'at': cue('backwards')}))
L("Psychologists found that people who expect to teach something learn it better than people who expect to be tested. It's called the protégé effect.",
  S('yard_day', 'medium', [C('you', 'board', 'camera', 'happy', 'teach')], subject='you', crowd=False, props=BOARD, zoom=zoom('teach', 'PROTÉGÉ EFFECT', frm=(44, 44), at='teach')))
L("Level one hundred was never about you getting stronger. It was about you making everyone around you stronger.",
  S('yard_day', 'wide', [C('you', 'center', 0.3, 'happy', 'armsUp'), C('tank', 'court', 'you', 'happy', 'flex'), C('dex', 'court2', 'you', 'happy', 'flex')], crowd={'mood': 'happy', 'lookAt': 'you'}))

# =============== 9 · WARM ENDING (gate, sunrise) ===============
L("Day ninety. The gate opens at sunrise.",
  S('yard_dawn', 'wide', [C('you', 'center', None, 'happy', walkTo='gate'), C('dex', 'court2', 'you', 'happy')], location='THE GATE · DAY 90'))
L("Dex hugs you so hard you hear something crack. Teach me one more time when I get out, he says.",
  S('yard_dawn', CAM([5.35, 1.9, 5.0], [5.35, 1.35, 1.9]), [C('dex', 'hug_b', None, 'happy', 'hug'), C('you', 'hug_a', None, 'happy', 'hug')], crowd=False, bubble=bub('Teach me one more time.', 58, 20, at='teach')), talker='dex', sfx=[{'at': cue('crack'), 'tag': 'bump'}])
L("You step outside a free person. And there, tied to the fence for some reason, is the police horse.",
  S('yard_dawn', 'close', [C('you', 'gate2', 'camera', 'happy')], subject='you', crowd=False),
  S('yard_dawn', CAM([2.9, 1.8, 1.5], [6.4, 1.1, 1.4]), [C('you', 'gate2', 3.3, 'shocked')], props=HORSE(), crowd=False, at=cue('horse'), tags=[tag('THE POLICE HORSE', 30, 30, '#FF5A5F', at='horse')]))
L("It kicks you right in the shin.",
  S('yard_dawn', CAM([2.9, 1.8, 1.5], [6.4, 1.1, 1.4]), [C('you', 'gate2', 3.3, 'shocked')], props=HORSE('kick'), crowd=False),
  S('yard_dawn', CAM([3.4, 1.6, 1.7], [6.5, 0.7, 1.7]), [C('you', 'gate2', 3.3, 'shocked', 'down')], props=HORSE(), crowd=False, at=cue('shin')),
  sfx=[{'at': cue('kicks'), 'tag': 'bump'}])
L("Ding. Level one hundred and one.",
  S('yard_dawn', CAM([3.4, 1.6, 1.7], [6.5, 0.7, 1.7]), [C('you', 'gate2', 3.3, 'happy', 'down')], props=HORSE(), crowd=False, stamp=ding('ding', 'LEVEL 101')),
  level=(101, 'ding'), losses=(214, 'ding'))
L("Turns out there's no max level.",
  S('yard_dawn', 'medium', [C('you', 'gate', 'camera', 'happy', 'flex')], subject='you', crowd=False))
L("And honestly, that's true outside prison too. Every expert you've ever looked up to has lost more times than you've even tried.",
  S('yard_dawn', 'medium', [C('you', 'gate', -0.6, 'happy', gaze=[0.4, 0.3])], subject='you', crowd=False))

# =============== 10 · COMMENT QUESTION ===============
L("If you could stop at one level, which would you pick? Level ten reflexes, level thirty bones, or level one hundred? Tell me down in the comments, and subscribe so you don't miss the next What If.",
  {'kind': 'pick', 'title': 'WHICH LEVEL WOULD YOU STOP AT?', 'options': [['LEVEL 10', 'Lightning reflexes'], ['LEVEL 30', 'Unbreakable bones'], ['LEVEL 100', 'Make everyone stronger']]})

EP = {
    'id': 'ep01v2-lose-level',
    'series': 'power',
    'title': 'What If You Leveled Up Every Time You LOST a Fight... in PRISON?',
    'format': 'long',
    'captions': True,
    'style': 'clean',
    'counter': {'key': 'LEVEL', 'label': 'LEVEL', 'key2': 'LOSSES', 'label2': 'LOSSES', 'max': 100, 'icon': '▲'},
    'sources': [
        {'claim': 'Grip strength predicts mortality better than systolic BP (PURE, ~140k adults, 17 countries)', 'url': 'https://pubmed.ncbi.nlm.nih.gov/25982160/'},
        {'claim': 'Hypercorrection effect', 'url': 'https://pubmed.ncbi.nlm.nih.gov/27648988/'},
        {'claim': '~20% learning gain from mistakes; students thought they learned less', 'url': 'https://hum.su.se/cmlink/portaler-nod/arkiv-nyheter-mm-nod/arkiv-ceul/aktuell-h%C3%B6gskolepedagogisk-forskning-arkiv/when-getting-it-wrong-actually-helps-1.615176'},
        {'claim': 'Reaction time ~250 ms average; ~100-120 ms fighter pilots / F1', 'url': 'https://www.pubnub.com/blog/how-fast-is-realtime-human-perception-and-technology/'},
        {'claim': "Wolff's law; weightlifters' bone density", 'url': 'https://en.wikipedia.org/wiki/Wolff%27s_law'},
        {'claim': 'VO2max +20.6% after 6 weeks of near-maximal training', 'url': 'https://pubmed.ncbi.nlm.nih.gov/18580415/'},
        {'claim': 'Athletes: higher pain tolerance, same threshold (Tesarz 2012 meta-analysis)', 'url': 'https://pubmed.ncbi.nlm.nih.gov/22607985/'},
        {'claim': 'Protégé effect: expecting to teach improves learning (Nestojko 2014)', 'url': 'https://source.washu.edu/2014/07/expecting-to-teach-enhances-learning-recall/'},
    ],
    'spine': [
        {'key': 'LEVEL', 'label': 'LEVEL', 'side': 'left', 'start': 1},
        {'key': 'LOSSES', 'label': 'LOSSES', 'side': 'right', 'start': 0},
    ],
    'cast': CAST,
    'voices': {'narrator': JAY},
    'lines': LINES,
}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'episode.json')
json.dump(EP, open(out, 'w'), indent=1, ensure_ascii=False)
print(f"{len(LINES)} lines, {sum(len(l['text'].split()) for l in LINES)} words -> {out}")
