"""Builds episode.json for Episode 1: What If You Could Learn Any Skill in One Hour?
Lines 1-22 come from the approved opening demo (episodes/ep02-open); the rest follow the script doc beat by beat.
Run: python3 episodes/ep01-skill/build.py"""
import json, copy, os

HERE = os.path.dirname(os.path.abspath(__file__))
base = json.load(open(os.path.join(HERE, '..', 'ep02-open', 'episode.json')))

G, R, Y, T = '#3DDC84', '#FF5A5F', '#FFD23F', '#47E1D0'
HERO = {'shirt': '#FFD23F', 'hoodie': True, 'pants': '#34406a', 'tuft': True, 'sparkle': True, 'chestLogo': True, 'shoes': '#FF5A5F'}


def c(id, mark=None, mood='neutral', pose='stand', **kw):
    d = {'id': id, 'mood': mood, 'pose': pose}
    if mark: d['mark'] = mark
    d.update(kw)
    return d


def sc(set, cam, cast, **kw):
    d = {'kind': 'scene', 'set': set, 'cam': cam, 'cast': cast}
    d.update(kw)
    return d


def mv(pf, tf, pt=None, tt=None):
    return {'from': {'pos': pf, 'target': tf}, 'to': {'pos': pt or pf, 'target': tt or tf}}


def tag(text, x, y, color=G, at=None):
    d = {'text': text, 'x': x, 'y': y, 'color': color}
    if at: d['at'] = at
    return d


def cue(w, nth=None):
    return {'word': w, **({'nth': nth} if nth else {})}


def L(text, shots, **kw):
    d = {'text': text, 'voice': 'narrator', 'shots': shots}
    d.update(kw)
    return d


def spin(m=None, f=None, at=None):
    s = {}
    if m is not None: s['MASTERED'] = {'value': m, 'at': at} if at else m
    if f is not None: s['FORGOTTEN'] = {'value': f, 'at': at} if at else f
    return s


DING = lambda sub: {'text': 'DING!', 'sub': sub, 'color': G, 'at': {'cue': 'ding'}}
YOU_STOVE = c('you', 'stove', 'neutral', 'stand')
KITCHEN_WIDE = mv([0.4, 1.55, 2.4], [-0.6, 1.1, -1.6], [0.25, 1.5, 2.0], [-0.6, 1.1, -1.6])
BS_WIDE = mv([1.2, 1.45, 2.6], [0.1, 1.15, -1.6], [0.9, 1.4, 2.1], [0.1, 1.15, -1.6])
BS_GUITAR = mv([1.4, 1.35, 1.5], [-0.15, 0.9, -1.95], [1.2, 1.3, 1.0], [-0.15, 0.9, -1.95])
BED = mv([0.6, 1.25, 0.9], [-1.5, 0.95, -1.1], [0.35, 1.2, 0.6], [-1.5, 0.95, -1.1])
LOT = mv([1.6, 1.5, 4.6], [-1.2, 0.95, 0.6], [1.3, 1.45, 4.1], [-1.2, 0.95, 0.6])
CAFE = mv([2.3, 1.55, 1.5], [-0.5, 1.2, -1.5], [2.0, 1.55, 1.2], [-0.5, 1.2, -1.5])
PIER = mv([1.0, 1.6, -3.2], [0.0, 0.9, -9.0], [0.8, 1.55, -4.2], [0.0, 0.9, -9.0])
STAGE_FROM_CROWD = mv([0, 1.4, 9.5], [0, 1.4, -1], [0, 1.3, 7.5], [0, 1.35, -1])

new = []
# ---------------- Beat 4: the rules and the myth
new += [
    L('The next morning, you try to whistle while you make breakfast. Nothing comes out. Just air.', [
        sc('kitchen_am', KITCHEN_WIDE, [c('you', 'stove', 'happy', 'holdUp', prop='pan')], location='NEXT MORNING'),
        sc('kitchen_am', 'close', [c('you', 'stove', 'worried', 'stand')], subject='you', at={'cue': 'nothing'},
           words=[{'at': {'cue': 'air'}, 'text': 'pfff...', 'color': 'white', 'x': 62, 'y': 34, 'rot': -6}]),
    ], cues={'nothing': cue('nothing'), 'air': cue('air')}),
    L('Your phone buzzes. "Skill removed: whistling."', [
        sc('kitchen_am', 'close', [c('you', 'stove', 'shocked', 'stand', prop='phone')], subject='you',
           phone={'title': 'Skill removed', 'body': 'Whistling', 'x': 74, 'at': {'cue': 'removed'}},
           tags=[tag('− WHISTLING', 20, 30, R, {'cue': 'whistling'})]),
    ], cues={'removed': cue('removed'), 'whistling': cue('whistling')}, spine=spin(f=1, at={'cue': 'whistling'}), sfx=[{'at': 'start', 'tag': 'buzz'}]),
    L('So those are the rules.', [
        sc('kitchen_am', 'medium', [c('you', 'stove', 'worried', 'stand', prop='phone')], subject='you'),
    ]),
    L("Rule one: pick any skill, practice for one hour, and you're a master.", [
        sc('kitchen_am', KITCHEN_WIDE, [c('you', 'stove', 'happy', 'holdUp', prop='pan')],
           stamp={'text': 'RULE 1', 'sub': 'ONE HOUR = MASTERED', 'color': G, 'at': 'start'}),
    ]),
    L('Rule two: the moment you master it, a skill you already have is deleted. Completely at random.', [
        sc('kitchen_am', 'medium', [c('you', 'stove', 'worried', 'stand')], subject='you',
           stamp={'text': 'RULE 2', 'sub': 'A RANDOM SKILL IS DELETED', 'color': R, 'at': 'start'},
           grid={'slots': [{'label': 'WALKING', 'state': 'have'}, {'label': 'WHISTLING', 'state': 'gone'}, {'label': 'TYPING', 'state': 'have'},
                           {'label': 'MATH', 'state': 'have'}, {'label': 'COOKING', 'state': 'have'}, {'label': 'TIE A KNOT', 'state': 'have'}],
                 'x': 76, 'y': 58, 'at': {'cue': 'random'}}),
    ], cues={'random': cue('random')}),
    L("Rule three: the app never tells you what it took until it's gone. You find out when you need it.", [
        sc('kitchen_am', 'close', [c('you', 'stove', 'worried', 'stand')], subject='you',
           stamp={'text': 'RULE 3', 'sub': "YOU FIND OUT WHEN YOU NEED IT", 'color': Y, 'at': 'start'}),
    ]),
    L('Whistling? Who cares. You go straight back to the app.', [
        sc('kitchen_am', 'medium', [c('you', 'stove', 'smug', 'stand', prop='phone')], subject='you',
           phone={'title': 'Skill Store', 'body': 'Pick your next skill', 'button': 'BROWSE', 'x': 74, 'at': {'cue': 'straight'}}),
    ], cues={'straight': cue('straight')}),
    L("You've probably heard it takes ten thousand hours to master anything.", [
        sc('kitchen_am', 'close', [c('you', 'stove', 'smug', 'stand', prop='phone')], subject='you'),
        {'kind': 'number', 'at': {'cue': 'ten'}, 'label': 'HOURS TO MASTER ANYTHING?', 'from': 0, 'to': 10000, 'unit': 'h',
         'sub': 'The "10,000-hour rule"', 'source': 'Malcolm Gladwell, Outliers (2008)'},
    ], cues={'ten': cue('ten')}),
    L('But when researchers pooled 88 studies, practice explained only about twelve percent of the difference between people.', [
        {'kind': 'stamp', 'text': 'MYTH', 'sub': '10,000 HOURS', 'bg': R},
        {'kind': 'number', 'at': {'cue': 'practice'}, 'label': 'OF THE DIFFERENCE IS PRACTICE', 'from': 0, 'to': 12, 'unit': '%',
         'sub': 'Pooled results from 88 studies', 'source': 'Macnamara, Hambrick & Oswald (2014)'},
    ], cues={'practice': cue('practice')}),
    L('Nobody really knows how long mastery takes. Except you. It takes sixty minutes.', [
        sc('kitchen_am', 'medium', [c('you', 'stove', 'neutral', 'stand')], subject='you'),
        sc('kitchen_am', 'close', [c('you', 'stove', 'smug', 'stand')], subject='you', at={'cue': 'except'},
           stamp={'text': '60 MINUTES', 'sub': 'EVERY TIME', 'color': G, 'at': {'cue': 'sixty'}}),
    ], cues={'except': cue('except'), 'sixty': cue('sixty')}),
]

# ---------------- Beat 5: the spree
DANA2 = 'dana_bare'
new += [
    L('Day three: driving. One hour of videos and a racing game. Coach Dana gets in the car, and you parallel park in one smooth move. Ding.', [
        sc('bedroom_n', mv([1.2, 1.3, 1.2], [0.2, 1.0, -0.6]), [c('you', 'center', 'happy', 'holdUp', prop='phone')], location='DAY 3',
           words=[{'at': {'cue': 'racing'}, 'text': 'VROOM', 'color': 'yellow', 'x': 66, 'y': 32, 'rot': -6}]),
        sc('testlot_park', LOT, [c('you', None, 'smug', 'walk', pos=[0.6, 1.9], walkTo=[1.3, 1.6], face=0), c('dana', None, 'neutral', 'walk', pos=[-1.2, 2.0], walkTo=[0.9, 0.0], prop='clipboard')], at={'cue': 'coach'},
           props=[{'kind': 'car', 'pos': [1.6, 0.8], 'face': 0, 'text': 'student'}]),
        sc('testlot_park', mv([2.5, 2.2, 4.4], [-1.5, 0.4, -0.8], [1.8, 2.0, 3.6], [-2.5, 0.4, -1.4]), [], at={'cue': 'parallel'},
           props=[{'kind': 'car', 'pos': [1.6, 0.8], 'face': 0, 'text': 'student', 'move': {'to': [-3.5, -1.9], 'face': 1.5708, 'at': {'cue': 'parallel'}, 'dur': 50}}],
           stamp=DING('DRIVING MASTERED'),
           tags=[tag('+ DRIVING', 18, 28, G, {'cue': 'ding'}), tag('− SNAPPING YOUR FINGERS', 18, 36, R, {'cue': 'ding'})]),
    ], cues={'racing': cue('racing'), 'coach': cue('coach'), 'parallel': cue('parallel'), 'ding': cue('ding')}, spine=spin(2, 2, {'cue': 'ding'})),
    L("For the first time, she doesn't sigh. She just slowly takes off her sunglasses.", [
        sc('testlot_park', 'medium', [c('you', 'you', 'smug', 'stand'), c('dana', 'dana', 'neutral', 'stand', prop='clipboard', face='you')], subject='dana',
           props=[{'kind': 'car', 'pos': [-3.5, -1.9], 'face': 1.5708, 'text': 'student'}]),
        sc('testlot_park', 'close', [c('you', 'you', 'smug', 'stand'), c(DANA2, 'dana', 'shocked', 'holdUp', face='you')], subject=DANA2, at={'cue': 'takes'}),
    ], cues={'takes': cue('takes')}),
    L('Day five: juggling. Ding.', [
        sc('kitchen_am', mv([0.9, 1.45, 2.1], [0.6, 1.2, -0.2]), [c('you', 'center', 'happy', 'juggle', face='camera')], location='DAY 5',
           props=[{'kind': 'juggle', 'pos': [0.62, 0.17], 'y': 0.9}],
           stamp=DING('JUGGLING MASTERED'), tags=[tag('+ JUGGLING', 18, 28, G, {'cue': 'ding'}), tag('− YO-YO', 18, 36, R, {'cue': 'ding'})]),
    ], cues={'ding': cue('ding')}, spine=spin(3, 3, {'cue': 'ding'})),
    L("Here's a wild one. In a 2004 study, people who learned to juggle grew extra grey matter in three months. When they stopped, it shrank back.", [
        sc('kitchen_am', mv([0.9, 1.45, 2.1], [0.6, 1.2, -0.2], [0.8, 1.4, 1.7], [0.6, 1.2, -0.2]), [c('you', 'center', 'happy', 'juggle', face='camera')],
           props=[{'kind': 'juggle', 'pos': [0.62, 0.17], 'y': 0.9}],
           zoom={'art': 'brain', 'label': 'MORE GREY MATTER', 'x': 72, 'y': 46, 'r': 160, 'from': [52, 38], 'at': {'cue': 'grey'}}),
        {'kind': 'number', 'at': {'cue': 'stopped'}, 'label': 'MONTHS TO SHRINK BACK', 'from': 0, 'to': 3, 'sub': 'Learners who stopped juggling', 'source': 'Draganski et al., Nature (2004)'},
    ], cues={'grey': cue('grey'), 'stopped': cue('stopped')}),
    L('Your brain does that in an hour. And somewhere else, something shrinks.', [
        sc('kitchen_am', 'close', [c('you', 'center', 'smug', 'stand')], subject='you'),
        sc('kitchen_am', 'close', [c('you', 'center', 'worried', 'stand')], subject='you', at={'cue': 'somewhere'},
           tags=[tag('− ???', 20, 32, R, {'cue': 'shrinks'})]),
    ], cues={'somewhere': cue('somewhere'), 'shrinks': cue('shrinks')}),
    L('Day eight: Spanish. Ding.', [
        sc('cafe_day', CAFE, [c('jess', 'jess', 'happy', 'stand', face='you'), c('you', 'customer', 'happy', 'stand', face='jess')], location='DAY 8',
           bubble={'text': '¡Hola! Un café, por favor.', 'x': 40, 'y': 28, 'side': 'left', 'at': 'start'},
           stamp=DING('SPANISH MASTERED'), tags=[tag('+ SPANISH', 72, 28, G, {'cue': 'ding'}), tag('− BURPING THE ALPHABET', 72, 36, R, {'cue': 'ding'})]),
    ], cues={'ding': cue('ding')}, spine=spin(4, 4, {'cue': 'ding'})),
    L('Day nine: backflips. Ding.', [
        sc('testlot', LOT, [c('you', 'you', 'happy', 'stand', act={'type': 'backflip', 'at': {'cue': 'backflips'}}), c('dana', 'dana', 'shocked', 'stand', prop='clipboard', face='you')], location='DAY 9',
           words=[{'at': {'cue': 'backflips'}, 'text': 'BACKFLIP!', 'color': 'yellow', 'x': 30, 'y': 30, 'rot': -8, 'size': 1.2}],
           stamp=DING('BACKFLIPS MASTERED'), tags=[tag('+ BACKFLIPS', 70, 28, G, {'cue': 'ding'}), tag('− ???', 70, 36, R, {'cue': 'ding'})]),
    ], cues={'ding': cue('ding'), 'backflips': cue('backflips')}, spine=spin(5, 5, {'cue': 'ding'})),
    L('Day ten: chess. Ding.', [
        sc('cafe_day', mv([2.4, 1.45, 1.5], [2.4, 0.85, -0.2], [2.4, 1.35, 1.2], [2.4, 0.85, -0.2]), [c('you', 'chessA', 'smug', 'chess'), c('milo', 'chessB', 'shocked', 'chess')], location='DAY 10',
           props=[{'kind': 'chess', 'pos': [2.4, -0.2], 'y': 0.75, 'scale': 1.4, 'face': 1.5708}],
           words=[{'at': {'cue': 'ding'}, 'text': 'CHECKMATE', 'color': 'yellow', 'x': 30, 'y': 30, 'rot': -6}],
           stamp=DING('CHESS MASTERED'), tags=[tag('+ CHESS', 18, 28, G, {'cue': 'ding'}), tag('− ???', 18, 36, R, {'cue': 'ding'})]),
    ], cues={'ding': cue('ding')}, spine=spin(6, 6, {'cue': 'ding'})),
    L('You start ordering coffee in Spanish, just to talk to Jess. She laughs, and for the first time she writes your real name on the cup.', [
        sc('cafe_day', CAFE, [c('jess', 'jess', 'happy', 'stand', face='you'), c('you', 'customer', 'smug', 'stand', face='jess')]),
        sc('cafe_day', mv([1.4, 1.5, 0.4], [-0.2, 1.2, -1.9]), [c('jess', 'jess', 'happy', 'stand', prop='cup', face='you'), c('you', 'customer', 'happy', 'stand', face='jess')], at={'cue': 'writes'},
           zoom={'art': 'cupName', 'label': 'YOUR REAL NAME', 'x': 72, 'y': 46, 'r': 160, 'from': [50, 50], 'at': {'cue': 'name'}}),
    ], cues={'writes': cue('writes'), 'name': cue('name')}),
    L('On day twenty, you learn guitar. Ding.', [
        sc('bedroom_n', mv([1.6, 1.3, 1.6], [0.2, 1.0, -0.6]), [c('you', 'center', 'happy', 'strum')], location='DAY 20',
           props=[{'kind': 'guitar', 'pos': [0.28, -0.4], 'y': 0.95, 'face': 0}],
           stamp=DING('GUITAR MASTERED'), tags=[tag('+ GUITAR', 18, 28, G, {'cue': 'ding'}), tag('− ???', 18, 36, R, {'cue': 'ding'})]),
    ], cues={'ding': cue('ding')}, spine=spin(7, 7, {'cue': 'ding'})),
    L('Milo stares at you. "Two years," he says quietly. "Two years."', [
        sc('kitchen_am', mv([0.9, 1.35, 0.9], [2.75, 0.95, -1.25], [1.1, 1.3, 0.6], [2.75, 0.95, -1.25]), [c('milo', 'couch', 'sad', 'strum')], subject='milo'),
    ], talker='milo'),
    L('You start filming a new skill every day, and the videos explode.', [
        sc('bedroom_n', 'medium', [c('you', 'center', 'happy', 'juggle', face='camera')], subject='you',
           props=[{'kind': 'juggle', 'pos': [0.22, -0.25], 'y': 0.9}],
           words=[{'at': 'start', 'text': '● REC', 'color': 'coral', 'x': 14, 'y': 14}],
           tags=[tag('▶ 1.2M VIEWS', 72, 26, Y, {'cue': 'explode'}), tag('▶ 4.8M VIEWS', 72, 34, Y, {'cue': 'explode'}), tag('▶ 11M VIEWS', 72, 42, Y, {'cue': 'explode'})]),
    ], cues={'explode': cue('explode')}),
    L('By day forty, you have ten million followers, a talk show appearance, and a manager booking you an arena tour.', [
        {'kind': 'number', 'label': 'SKILLS MASTERED', 'from': 7, 'to': 40, 'sub': 'DAYS FLY BY', 'bg': '#1b1f3b'},
        {'kind': 'number', 'at': {'cue': 'ten'}, 'label': 'FOLLOWERS', 'from': 0, 'to': 10000000, 'sub': 'DAY 40', 'bg': '#1b1f3b'},
        sc('backstage', BS_WIDE, [c('you', 'you', 'smug', 'stand')], at={'cue': 'manager'}, tags=[tag('ARENA TOUR · SOLD OUT', 60, 30, Y, {'cue': 'arena'})]),
    ], cues={'ten': cue('ten'), 'manager': cue('manager'), 'arena': cue('arena')}, spine=spin(40, 40),
       sfx=[{'at': k, 'tag': 'ding'} for k in (16, 34, 48, 59, 68, 76, 83, 89, 94, 99)]),
    L("You're the guy who can do anything.", [
        sc('backstage', 'close', [c('you', 'you', 'smug', 'stand')], subject='you', tags=[tag('"THE GUY WHO CAN DO ANYTHING"', 60, 32, Y)]),
    ]),
    L("You just have no idea what you can't do anymore.", [
        sc('backstage', 'close', [c('you', 'you', 'worried', 'stand')], subject='you'),
    ], music='tense'),
]

# ---------------- Beat 6: the turn
new += [
    L('Life is perfect, right? Day forty-two. Jess finally says yes to a date. The beach, at sunset.', [
        sc('pier', PIER, [c('you', 'you', 'happy', 'stand', face='jess'), c('jess', 'jess', 'happy', 'stand', face='you')], location='DAY 42 · THE PIER'),
        sc('pier', 'medium', [c('you', 'you', 'happy', 'stand', face='jess'), c('jess', 'jess', 'happy', 'stand', face='you')], subject='jess', at={'cue': 'date'},
           tags=[tag('♥ DATE WITH JESS', 64, 28, '#FF4FA3', {'cue': 'date'})]),
    ], cues={'date': cue('date')}, music='curious'),
    L("You've got the Spanish. You've got the jokes. You've got the backflips. So you do one off the pier to impress her.", [
        sc('pier', mv([1.7, 1.4, -6.4], [-0.3, 1.05, -8.2], [1.5, 1.38, -6.8], [-0.3, 1.05, -8.2]), [c('you', 'you', 'smug', 'stand', face='jess'), c('jess', 'jess', 'happy', 'stand', face='you')],
           tags=[tag('+ SPANISH', 18, 26, G, {'cue': 'spanish'}), tag('+ JOKES', 18, 33, G, {'cue': 'jokes'}), tag('+ BACKFLIPS', 18, 40, G, {'cue': 'backflips'})]),
        sc('pier', mv([2.2, 1.0, -7.0], [0.0, 1.0, -10.0], [2.0, 0.9, -7.6], [0.0, 1.2, -10.4]), [c('you', 'edge', 'happy', 'stand', act={'type': 'backflip', 'at': {'cue': 'impress'}, 'dur': 26}), c('jess', 'jess', 'happy', 'stand', face='you')], at={'cue': 'one'},
           words=[{'at': {'cue': 'one'}, 'text': 'BACKFLIP!', 'color': 'yellow', 'x': 34, 'y': 28, 'rot': -8}]),
    ], cues={'spanish': cue('spanish'), 'jokes': cue('jokes'), 'backflips': cue('backflips'), 'one': cue('one'), 'impress': cue('impress')}, sfx=[{'at': 'end', 'tag': 'splash'}]),
    L('You hit the water. And you sink.', [
        sc('underwater', mv([0.6, 2.2, 2.6], [0, 2.4, -1.5], [0.5, 1.3, 2.2], [0, 1.0, -1.5]), [c('you', 'you', 'shocked', 'stand', act={'type': 'sink', 'y0': 3.4, 'y1': 0.5})], location='UNDER THE PIER',
           words=[{'at': {'cue': 'sink'}, 'text': 'GLUB', 'color': 'white', 'x': 64, 'y': 30, 'rot': 6}]),
    ], cues={'sink': cue('sink')}, music='tense', sfx=[{'at': 'start', 'tag': 'bubbles'}]),
    L('Because sometime in the last forty days, the app took swimming.', [
        sc('underwater', mv([0.4, 0.9, 1.4], [0, 1.0, -1.5]), [c('you', 'you', 'shocked', 'armsUp', y=0.45)],
           tags=[tag('− SWIMMING (FOUND OUT THE HARD WAY)', 50, 24, R, {'cue': 'swimming'})],
           stamp={'text': 'NERFED', 'sub': 'SWIMMING', 'color': R, 'at': {'cue': 'swimming'}}),
    ], cues={'swimming': cue('swimming')}),
    L('Milo, who only came to "carry the cooler", dives in and drags you out.', [
        sc('pier', mv([0.2, 1.4, -1.6], [0.9, 1.0, 0.2]), [c('milo', 'milo', 'shocked', 'stand', face='camera')], tags=[tag('MILO · COOLER CARRIER', 60, 28, T)]),
        sc('underwater', mv([1.4, 1.5, 2.6], [0.3, 1.1, -1.4]), [c('you', 'you', 'shocked', 'armsUp', y=0.45), c('milo', 'milo', 'angry', 'catch', face='you', y=0.45, act={'type': 'swimIn', 'from': [2.2, 3.4, -0.6], 'at': {'cue': 'dives'}, 'dur': 30})], at={'cue': 'dives'}),
    ], cues={'dives': cue('dives')}, sfx=[{'at': {'cue': 'dives'}, 'tag': 'splash'}]),
    L("And here's the creepy part. You remember swimming. Summer camp, the pool, the cannonballs. Your body just doesn't know how anymore.", [
        sc('pier', mv([1.4, 0.9, -6.0], [0, 0.5, -8.6]), [c('you', 'you', 'sad', 'tired'), c('milo', None, 'worried', 'stand', pos=[0.8, -8.0], face='you'), c('jess', 'jess', 'worried', 'stand', face='you')]),
        sc('pier', 'close', [c('you', 'you', 'sad', 'tired')], subject='you', at={'cue': 'body'}),
    ], cues={'body': cue('body')}, music='sad'),
    L("Try this right now. Sign your name while watching your hand in a mirror. Terrible, right? Do it ten times and you get better, even though your memories don't change. A famous patient called H.M. couldn't form new memories after surgery in 1953. But he got better at mirror drawing every single day, while swearing he'd never done it before.", [
        {'kind': 'stamp', 'text': 'TRY THIS', 'sub': 'SIGN YOUR NAME IN A MIRROR', 'bg': '#1b1f3b'},
        sc('bedroom_n', 'medium', [c('you', 'center', 'neutral', 'holdUp', prop='phone')], subject='you', at={'cue': 'terrible'},
           words=[{'at': {'cue': 'terrible'}, 'text': 'TERRIBLE.', 'color': 'coral', 'x': 66, 'y': 30, 'rot': 6}]),
        sc('bedroom_n', 'close', [c('you', 'center', 'happy', 'holdUp', prop='phone')], subject='you', at={'cue': 'better'},
           tags=[tag('+ BETTER EVERY TRY', 70, 30, G, {'cue': 'better'})]),
        {'kind': 'number', 'at': {'cue': 'patient'}, 'label': 'PATIENT H.M. · SURGERY', 'from': 1900, 'to': 1953, 'sub': 'Lost the ability to form new memories', 'source': 'Scoville & Milner (1957)', 'bg': '#1b1f3b'},
        sc('bedroom_n', 'medium', [c('you', 'center', 'neutral', 'stand')], subject='you', at={'cue': 'mirror'},
           zoom={'art': 'brain', 'label': 'GOT BETTER EVERY DAY', 'x': 72, 'y': 46, 'r': 160, 'from': [52, 34], 'at': {'cue': 'mirror'}}),
    ], cues={'terrible': cue('terrible'), 'better': cue('better'), 'patient': cue('patient'), 'mirror': cue('mirror', 1)}),
    L('Skills and memories are stored in different parts of the brain. The app only deletes skills.', [
        sc('bedroom_n', 'close', [c('you', 'center', 'neutral', 'stand')], subject='you',
           zoom={'art': 'brain', 'label': 'SKILLS ≠ MEMORIES', 'x': 72, 'y': 46, 'r': 160, 'from': [52, 34], 'at': 'start'},
           stamp={'text': 'SKILLS ONLY', 'sub': 'MEMORIES STAY', 'color': R, 'at': {'cue': 'deletes'}}),
    ], cues={'deletes': cue('deletes')}),
    L("Which means anything could already be gone. You just won't know until you need it.", [
        sc('bedroom_n', 'close', [c('you', 'center', 'worried', 'stand')], subject='you', tags=[tag('− ???', 70, 30, R, 'start'), tag('− ???', 70, 38, R, {'cue': 'need'})]),
    ], cues={'need': cue('need')}, music='tense'),
]

# ---------------- Beat 7: trying and failing
CHECK = lambda states: {'slots': [{'label': l, 'state': s} for l, s in states], 'x': 74, 'y': 56, 'title': 'MORNING CHECK'}
new += [
    L('So you make a list. Every morning, you test every skill you\'ve ever had.', [
        sc('kitchen_am', KITCHEN_WIDE, [c('you', 'stove', 'neutral', 'stand', prop='clipboard')], location='EVERY MORNING'),
    ]),
    L('Tie a knot. Check. Ride a bike. Check. Read a menu. Check. Snap your fingers. Nothing.', [
        sc('kitchen_am', 'medium', [c('you', 'stove', 'neutral', 'stand', prop='clipboard')], subject='you',
           grid=CHECK([('TIE A KNOT ✓', 'have'), ('RIDE A BIKE ✓', 'have'), ('READ A MENU ✓', 'have'), ('SNAP FINGERS', 'gone')]) | {'at': {'cue': 'snap'}}),
        sc('kitchen_am', 'close', [c('you', 'stove', 'shocked', 'stand')], subject='you', at={'cue': 'nothing'}, tags=[tag('− SNAPPING YOUR FINGERS', 20, 30, R)]),
    ], cues={'snap': cue('snap'), 'nothing': cue('nothing')}),
    L('You relearn swimming. Ding. The app takes riding a bike. They say you never forget how to ride a bike. Wrong.', [
        sc('kitchen_am', 'medium', [c('you', 'stove', 'happy', 'stand')], subject='you',
           grid={'slots': [{'label': 'SWIMMING', 'state': 'new'}, {'label': 'RIDE A BIKE', 'state': 'gone'}, {'label': 'COOKING', 'state': 'have'}],
                 'x': 74, 'y': 56, 'at': {'cue': 'ding'}}),
        sc('kitchen_am', 'close', [c('you', 'stove', 'angry', 'stand')], subject='you', at={'cue': 'they'},
           stamp={'text': 'MYTH', 'sub': '"YOU NEVER FORGET"', 'color': R, 'at': {'cue': 'wrong'}}),
    ], cues={'ding': cue('ding'), 'they': cue('they'), 'wrong': cue('wrong')}, spine=spin(41, 41, {'cue': 'ding'})),
    L('You relearn the bike. Ding. It takes your Spanish, mid-sentence, on your second date with Jess.', [
        sc('cafe_day', CAFE, [c('jess', 'jess', 'happy', 'stand', face='you'), c('you', 'customer', 'happy', 'stand', face='jess')],
           bubble={'text': 'Y entonces mi... uh...', 'x': 40, 'y': 28, 'side': 'left', 'at': {'cue': 'spanish'}}),
        sc('cafe_day', 'medium', [c('jess', 'jess', 'shocked', 'stand', face='you'), c('you', 'customer', 'worried', 'stand', face='jess')], subject='jess', at={'cue': 'second'},
           tags=[tag('− SPANISH (MID-SENTENCE)', 66, 30, R)]),
    ], cues={'ding': cue('ding'), 'spanish': cue('spanish'), 'second': cue('second')}, spine=spin(42, 42, {'cue': 'ding'})),
    L('You try sleeping on it. Scientists found a night of sleep makes a new skill about twenty percent faster.', [
        sc('bedroom_n', BED, [c('you', 'bed', 'sad', 'sit')], location='11:00 PM'),
        {'kind': 'number', 'at': {'cue': 'twenty'}, 'label': 'FASTER AFTER A NIGHT OF SLEEP', 'from': 0, 'to': 20, 'unit': '%', 'sub': 'New motor skill, tested next day', 'source': 'Walker et al., Neuron (2002)'},
    ], cues={'twenty': cue('twenty')}),
    L("So you sleep twelve hours a night to lock your skills in. It helps your juggling. It doesn't stop the app.", [
        sc('bedroom_n', BED, [c('you', 'bed', 'neutral', 'sit')], words=[{'at': 'start', 'text': 'Zzz', 'color': 'white', 'x': 30, 'y': 30, 'rot': -6}]),
        sc('kitchen_am', mv([0.9, 1.45, 2.1], [0.6, 1.2, -0.2]), [c('you', 'center', 'happy', 'juggle', face='camera')], at={'cue': 'helps'},
           props=[{'kind': 'juggle', 'pos': [0.62, 0.17], 'y': 0.9}]),
        sc('kitchen_am', 'close', [c('you', 'center', 'worried', 'stand')], subject='you', at={'cue': 'stop'}, tags=[tag('− ???', 70, 30, R)]),
    ], cues={'helps': cue('helps'), 'stop': cue('stop')}),
    L("Fast-forward to day sixty. You've mastered ninety-eight skills. And lost ninety-seven.", [
        {'kind': 'number', 'label': 'SKILLS MASTERED', 'from': 42, 'to': 98, 'sub': 'DAYS FLY BY', 'bg': '#1b1f3b'},
        {'kind': 'number', 'at': {'cue': 'lost'}, 'label': 'SKILLS LOST', 'from': 42, 'to': 97, 'sub': 'DAY 60', 'bg': '#3a1620'},
    ], cues={'lost': cue('lost')}, spine=spin(98, 97),
       sfx=[{'at': k, 'tag': 'ding'} for k in (10, 24, 36, 46, 54, 61, 67, 72, 77, 81, 85, 89)]),
    L('Which brings us back to the arena.', [
        sc('backstage', BS_WIDE, [c('you', 'you', 'worried', 'stand')], location='SOLD-OUT ARENA · 8:00 PM'),
    ]),
]

# ---------------- Beat 8: climax
YOU_UKE = 'you_uke'
WHEEL_LEFT = ['WALKING?', 'TALKING?', 'READING?', 'COOKING', 'DRIVING', 'JUGGLING', 'BACKFLIPS', 'CHESS']
new += [
    L('An hour before the show, your hands were shaking. So you opened the app one more time and learned stage presence. Ding.', [
        sc('backstage', 'medium', [c('you', 'you', 'worried', 'stand', prop='phone', act={'type': 'shake', 'at': {'cue': 'hands'}})], subject='you'),
        sc('backstage', 'close', [c('you', 'you', 'smug', 'stand', prop='phone')], subject='you', at={'cue': 'stage'},
           stamp=DING('STAGE PRESENCE MASTERED'), tags=[tag('+ STAGE PRESENCE', 20, 30, G, {'cue': 'ding'})]),
    ], cues={'shaking': cue('shaking'), 'hands': cue('hands'), 'stage': cue('stage'), 'ding': cue('ding')}, spine=spin(m=99, at={'cue': 'ding'})),
    L('And the app took guitar.', [
        sc('backstage', 'close', [c('you', 'you', 'shocked', 'stand')], subject='you',
           tags=[tag('− GUITAR (THE ONE YOU NEEDED)', 62, 34, R, {'cue': 'guitar'})],
           stamp={'text': 'NERFED', 'sub': 'GUITAR', 'color': R, 'at': {'cue': 'guitar'}}),
    ], cues={'guitar': cue('guitar')}, spine=spin(f=98, at={'cue': 'guitar'})),
    L("Now twenty thousand people are waiting for a solo you can't play.", [
        sc('backstage', BS_GUITAR, [c('you', 'you', 'worried', 'stand', face=-1.9)]),
    ], sfx=[{'at': 'start', 'tag': 'crowd'}]),
    L('Your manager says, "Just learn it again." But that takes an hour. You have five minutes.', [
        sc('backstage', 'close', [c('you', 'you', 'worried', 'stand', prop='phone')], subject='you',
           wheel={'items': WHEEL_LEFT, 'title': "WHAT'S LEFT", 'x': 74, 'y': 54, 'at': 'start'},
           stamp={'text': '5:00', 'sub': 'UNTIL SHOWTIME', 'color': R, 'at': {'cue': 'five'}}),
    ], cues={'five': cue('five')}, sfx=[{'at': 'start', 'tag': 'heartbeat'}]),
    L("Then the door opens. It's Milo, holding his terrible ukulele.", [
        sc('backstage', BS_WIDE, [c('you', 'you', 'shocked', 'stand', face='milo'), c('milo', None, 'happy', 'walk', pos=[-3.4, 1.8], walkTo=[-0.7, -0.6], face='you')]),
    ], music='sad'),
    L('"Three chords," he says. "It\'s all I know. Took me two years. I can teach you in five minutes."', [
        sc('backstage', 'medium', [c('milo', None, 'happy', 'teach', pos=[-0.7, -0.6], face='you'), c('you', 'you', 'worried', 'stand', face='milo')], subject='milo'),
    ], talker='milo'),
    L("You learn them badly. Your fingers hurt. It's the first thing you've learned the slow way in sixty days.", [
        sc('backstage', 'medium', [c(YOU_UKE, 'you', 'worried', 'strum'), c('milo', None, 'happy', 'teach', pos=[-0.7, -0.6], face=YOU_UKE)], subject=YOU_UKE,
           words=[{'at': {'cue': 'hurt'}, 'text': 'ow', 'color': 'coral', 'x': 62, 'y': 40, 'rot': 8}]),
        sc('backstage', 'close', [c(YOU_UKE, 'you', 'happy', 'strum')], subject=YOU_UKE, at={'cue': 'first'},
           tags=[tag('+ 3 CHORDS (THE SLOW WAY)', 62, 30, T, {'cue': 'slow'})]),
    ], cues={'hurt': cue('hurt'), 'first': cue('first'), 'slow': cue('slow')}),
    L('You walk on stage holding a ukulele. Twenty thousand people go quiet.', [
        sc('stage', STAGE_FROM_CROWD, [c(YOU_UKE, None, 'worried', 'walk', pos=[-5.5, 0.4], walkTo=[-0.6, 0.5])], location='SOLD-OUT ARENA · 9:00 PM'),
        sc('stage', mv([0.4, 1.5, -1.0], [0, 0.6, 12], [0.2, 1.5, -0.6], [0, 0.6, 12]), [c(YOU_UKE, 'you', 'worried', 'stand', face=3.14)], at={'cue': 'twenty'},
           words=[{'at': {'cue': 'quiet'}, 'text': '...', 'color': 'white', 'x': 50, 'y': 30}]),
    ], cues={'twenty': cue('twenty'), 'quiet': cue('quiet')}, music='none', sfx=[{'at': {'cue': 'quiet'}, 'tag': 'hush'}]),
    L('You play three chords. Badly. Milo plays them next to you. Worse.', [
        sc('stage', 'medium', [c(YOU_UKE, 'you', 'worried', 'strum'), c('milo', 'milo', 'happy', 'strum')], subject=YOU_UKE),
        sc('stage', 'medium', [c(YOU_UKE, 'you', 'happy', 'strum'), c('milo', 'milo', 'happy', 'strum')], subject='milo', at={'cue': 'milo'},
           words=[{'at': {'cue': 'worse'}, 'text': 'WORSE.', 'color': 'coral', 'x': 66, 'y': 30, 'rot': 6}]),
    ], cues={'milo': cue('milo'), 'worse': cue('worse')}),
    L('And the whole arena starts singing along.', [
        sc('stage', mv([0.0, 1.6, -0.5], [0, 1.0, 14], [0.0, 1.9, 0.2], [0, 1.0, 14]), [c(YOU_UKE, 'you', 'happy', 'strum', face=3.14), c('milo', 'milo', 'happy', 'strum', face=3.14)],
           tags=[tag('+ 20,000 PEOPLE SINGING', 50, 22, G, {'cue': 'singing'})]),
    ], cues={'singing': cue('singing')}, music='epic', sfx=[{'at': 'start', 'tag': 'crowdsing'}]),
    L("It's the best show of the tour. Nobody even notices the solo is missing.", [
        sc('stage', STAGE_FROM_CROWD, [c(YOU_UKE, 'you', 'happy', 'cheer'), c('milo', 'milo', 'happy', 'cheer')],
           props=[{'kind': 'confetti', 'pos': [0, 0.5], 'y': 0}],
           stamp={'text': 'BEST SHOW', 'sub': 'OF THE TOUR', 'color': Y, 'at': {'cue': 'best'}}),
    ], cues={'best': cue('best')}, sfx=[{'at': 'start', 'tag': 'popper'}, {'at': 'start', 'tag': 'crowd'}]),
]

# ---------------- Beat 9: twist
TWIST = ['COOKING', 'DRIVING', 'JUGGLING', 'BACKFLIPS', 'CHESS', 'SWIMMING', '3 CHORDS', 'LEARN ANYTHING IN 1 HOUR']
new += [
    L('That night, your phone buzzes one last time.', [
        sc('bedroom_n', BED, [c('you', 'bed', 'neutral', 'sit', prop='phone')], location='THAT NIGHT'),
    ], music='tense', sfx=[{'at': 'start', 'tag': 'buzz'}]),
    L('"Skill Store: one final skill, on us. Price: one random skill."', [
        sc('bedroom_n', 'close', [c('you', 'bed', 'neutral', 'sit', prop='phone')], subject='you',
           phone={'title': 'One final skill, on us.', 'body': 'Price: one random skill.', 'button': 'ACCEPT', 'x': 72}),
    ]),
    L('You think about it. Then you type: patience.', [
        sc('bedroom_n', 'close', [c('you', 'bed', 'neutral', 'sit', prop='phone')], subject='you'),
        sc('bedroom_n', 'close', [c('you', 'bed', 'smug', 'sit', prop='phone')], subject='you', at={'cue': 'type'},
           phone={'title': 'Learn a skill', 'body': 'PATIENCE', 'button': 'ACCEPT', 'x': 72, 'press': 52, 'typing': True}),
    ], cues={'type': cue('type')}),
    L('Ding. The wheel spins through everything you have left. Cooking. Driving. Juggling. Backflips.', [
        sc('bedroom_n', 'medium', [c('you', 'bed', 'smug', 'sit', prop='phone')], subject='you',
           stamp=DING('PATIENCE MASTERED'), wheel={'items': TWIST, 'title': 'PRICE', 'x': 74, 'y': 54, 'at': {'cue': 'wheel'}}),
    ], cues={'ding': cue('ding'), 'wheel': cue('wheel')}, spine=spin(m=100, at={'cue': 'ding'})),
    L("And it stops on one you didn't even know was on the list.", [
        sc('bedroom_n', 'close', [c('you', 'bed', 'worried', 'sit', prop='phone')], subject='you',
           wheel={'items': TWIST, 'title': 'PRICE', 'x': 74, 'y': 54, 'at': 'start'}),
    ]),
    L('Learning anything in one hour.', [
        sc('bedroom_n', 'close', [c('you', 'bed', 'shocked', 'sit', prop='phone')], subject='you',
           wheel={'items': TWIST, 'stop': 7, 'spin': 22, 'vanish': True, 'title': 'PRICE', 'x': 74, 'y': 54, 'at': 'start'}),
    ], spine=spin(f=99, at='end'), minSeconds=3.4, sfx=[{'at': 70, 'tag': 'glitch'}]),
    L('You keep every skill you have left. You just can\'t get new ones for free anymore.', [
        {'kind': 'stamp', 'text': 'POWER DELETED', 'sub': 'SKILL STORE HAS BEEN REMOVED', 'bg': R},
        sc('bedroom_n', BED, [c('you', 'bed', 'neutral', 'sit')], at={'cue': 'keep'}),
    ], cues={'keep': cue('keep')}),
]

# ---------------- Beat 10: warm ending
new += [
    L('The next morning, you try to make toast. You burn it. Cooking went weeks ago.', [
        sc('kitchen_am', mv([-1.1, 1.5, 0.7], [-2.6, 1.1, -2.3], [-1.3, 1.45, 0.4], [-2.6, 1.1, -2.3]), [c('you', 'toast', 'shocked', 'stand')], location='THE NEXT MORNING',
           props=[{'kind': 'smoke', 'pos': [-2.15, -2.75], 'y': 1.0}], tags=[tag('− COOKING (WEEKS AGO)', 64, 30, R, {'cue': 'cooking'})]),
    ], cues={'cooking': cue('cooking')}, music='sad'),
    L('Milo hands you a pan. "Again," he says.', [
        sc('kitchen_am', KITCHEN_WIDE, [c('you', 'stove', 'sad', 'stand', face='milo'), c('milo', 'center', 'happy', 'holdUp', prop='pan', face='you')]),
    ], talker='milo'),
    L('Downstairs, Jess asks your name. You don\'t say "Um." You don\'t say it in Spanish. You just say it.', [
        sc('cafe_day', CAFE, [c('jess', 'jess', 'happy', 'stand', face='you'), c('you', 'customer', 'neutral', 'stand', face='jess')]),
        sc('cafe_day', mv([1.4, 1.5, 0.4], [-0.2, 1.2, -1.9]), [c('jess', 'jess', 'happy', 'stand', face='you', prop='cup'), c('you', 'customer', 'happy', 'stand', face='jess')], at={'cue': 'just'},
           tags=[tag('+ SAYING YOUR NAME', 64, 30, G, {'cue': 'say', })],
           zoom={'art': 'cupName', 'label': 'NO MORE "UM"', 'x': 74, 'y': 46, 'r': 150, 'from': [52, 50], 'at': {'cue': 'say'}}),
    ], cues={'just': cue('just'), 'say': cue('say', 3)}),
    L('And on your fridge there\'s a new list. Swimming. Spanish. Guitar. Whistling.', [
        sc('kitchen_am', mv([-0.6, 1.5, 1.6], [1.0, 1.2, -2.7], [-0.4, 1.48, 1.2], [1.0, 1.2, -2.7]), [],
           grid={'slots': [{'label': 'SWIMMING', 'state': 'have'}, {'label': 'SPANISH', 'state': 'have'}, {'label': 'GUITAR', 'state': 'have'}, {'label': 'WHISTLING', 'state': 'have'}],
                 'x': 30, 'y': 50, 'title': 'THE SLOW WAY', 'at': {'cue': 'list'}}),
    ], cues={'list': cue('list')}),
    L('Learning them the slow way is going to take forever.', [
        sc('kitchen_am', 'close', [c('you', 'center', 'neutral', 'stand')], subject='you'),
    ]),
    L('And for the first time, that sounds kind of great.', [
        sc('kitchen_am', KITCHEN_WIDE, [c('you', 'stove', 'happy', 'holdUp', prop='pan'), c('milo', 'couch', 'happy', 'strum')]),
    ]),
    L("So if you had Skill Store for one day, what's the one skill you'd learn, and which one would you be scared to lose? Tell me in the comments.", [
        {'kind': 'pick', 'title': 'ONE SKILL IN ONE HOUR?', 'options': [['LEARN GUITAR', 'Risk: you forget how to swim'], ['LEARN A LANGUAGE', 'Risk: you forget how to drive'], ['FLY A PLANE', 'Risk: you forget how to walk']]},
    ], music='curious', minSeconds=9),
]

ep = copy.deepcopy(base)
ep['id'] = 'ep01-skill'
ep['voiceSpeed'] = 1.1
ep['music'] = 'tense'
ep['cast']['you_uke'] = {'name': 'You', 'look': dict(HERO, uke=True)}
dana = copy.deepcopy(ep['cast']['dana']); dana['look'].pop('sunglasses', None); dana['name'] = 'Coach Dana'
ep['cast'][DANA2] = dana
lines = copy.deepcopy(base['lines'])
for l in lines:
    if l['n'] == 8: l['music'] = 'curious'
    if l['n'] == 1: l['sfx'] = [{'at': 'start', 'tag': 'crowd'}]
    if l['n'] == 7: l['sfx'] = [{'at': {'cue': 'rewind'}, 'tag': 'rewind'}]
    if l['n'] == 14: l['sfx'] = [{'at': 'start', 'tag': 'buzz'}]
    if l['n'] == 10:
        l['shots'][-1]['words'] = [{'at': 'end', 'text': '*sigh*', 'color': 'white', 'x': 62, 'y': 30}]
    if l['n'] == 13:
        l['shots'][0].setdefault('words', []).append({'at': {'cue': 'chords'}, 'text': '♪ plunk ♪', 'color': 'white', 'x': 40, 'y': 40, 'rot': -8})
        l.setdefault('cues', {})['chords'] = {'word': 'chords'}
    for s in l['shots']:
        if s.get('set') == 'backstage' and l['n'] == 1:
            s['cam'] = mv([2.0, 1.45, 1.9], [-0.3, 1.1, -1.8], [1.7, 1.4, 1.5], [-0.3, 1.1, -1.8])
lines += new
for i, l in enumerate(lines):
    l['n'] = i + 1
    if l.get('music') is None: l.pop('music', None)
ep['lines'] = lines
ep['sources'] = [
    {'claim': 'About 20 hours of focused practice to get decent at a skill', 'url': 'https://classcentral.com/classroom/youtube-the-first-20-hours-how-to-learn-anything-josh-kaufman-tedxcsu-158286'},
    {'claim': 'Practice explained about 12% of performance differences across 88 studies', 'url': 'https://www.princeton.edu/news/2014/07/03/becoming-expert-takes-more-practice'},
    {'claim': 'Juggling grew grey matter that shrank back after stopping', 'url': 'https://www.doi.org/10.1038/427311A'},
    {'claim': 'Patient H.M. improved at mirror drawing without remembering it', 'url': 'https://pressbooks.cuny.edu/psy320/?p=997'},
    {'claim': 'A night of sleep gave about a 20% boost to a new motor skill', 'url': 'https://pubmed.ncbi.nlm.nih.gov/12123620/'},
]
json.dump(ep, open(os.path.join(HERE, 'episode.json'), 'w'), indent=1, ensure_ascii=False)
print(len(lines), 'lines,', sum(len(l['text'].split()) for l in lines), 'words')
