"""Source of truth for the launch topic bank. Run to regenerate bank.json and BANK.md.

Every `fact` is a lead, not a verified claim: the script writer must find and cite a source
for it (or drop it) before an episode is written. status: queued | scripted | published | dropped
"""
import json

T = []
def t(series, slug, title, buff, nerf, setting, meter, fact, a, b):
    T.append(dict(id=f"{series}-{len([x for x in T if x['series']==series])+1:02d}", series=series, slug=slug, title=title,
                  buff=buff, nerf=nerf, setting=setting, meter=meter, fact=fact, short_choice={'A': a, 'B': b}, status='queued'))

# ---------------- BRAIN BUFF: mind upgrades vs real-world limits ----------------
t('brain', 'iq-casino', 'What If You Had 500 IQ in a Casino?',
  'You can count every card and calculate every odd instantly.', 'Every time you win, the casino’s suspicion meter rises; at 100% you’re banned for life.',
  ['casino floor', 'security office', 'parking lot'], 'CHIPS $100 → $250,000 · SUSPICION 0% → 99%',
  'Card counting is legal in the US, but casinos can refuse service to counters (verify Nevada rules).',
  'Cash out now with $250,000', 'Play one more hand for $1,000,000')
t('brain', 'perfect-memory', 'What If You Could Never Forget Anything?',
  'Perfect recall of every page, face and conversation.', 'You can’t forget the bad stuff either: every embarrassing moment replays in full HD.',
  ['home', 'school exam hall', 'family dinner'], 'MEMORIES STORED 0 → 9,999,999 · CRINGE 0% → 100%',
  'Highly Superior Autobiographical Memory (HSAM) has only a few dozen documented cases (verify count and source).',
  'Delete your best memory to erase your worst', 'Keep everything forever')
t('brain', 'reaction-10x', 'What If Your Reaction Time Was 10x Faster?',
  'You react in a fraction of a second; dodging, catching, gaming at superhuman speed.', 'Time feels 10x slower: a 10-minute wait feels like 100 minutes.',
  ['school hallway', 'basketball court', 'arcade'], 'REACTION 250ms → 25ms · BOREDOM 0% → 100%',
  'Typical human visual reaction time is around 200–250 ms (verify source).',
  'Go pro at esports', 'Become a stunt double')
t('brain', 'learn-1-hour', 'What If You Could Learn Any Skill in One Hour?',
  'Any skill mastered after one hour of practice.', 'Each new skill erases one you already had, chosen at random.',
  ['home', 'music store', 'hospital training room'], 'SKILLS 12 → 12 (always) · LOST: ???',
  'The popular “10,000-hour rule” traces back to research by Anders Ericsson (verify and summarise fairly).',
  'Learn surgery and forget how to drive', 'Learn guitar and forget how to swim')
t('brain', 'iq-gameshow', 'What If You Had 500 IQ on a Game Show?',
  'You know every answer before the host finishes reading.', 'Each correct answer costs you 10 IQ points, permanently.',
  ['TV studio', 'green room', 'home'], 'IQ 500 → 110 · WINNINGS $0 → $2,000,000',
  'Ken Jennings won 74 consecutive Jeopardy! games in 2004 (verify).',
  'Answer the final question and drop to IQ 100', 'Walk away a genius with half the money')
t('brain', 'speed-reader', 'What If You Could Read 1,000 Words Per Second?',
  'You read entire libraries in an afternoon.', 'You can’t stop reading any text you see, ever: signs, labels, screens.',
  ['library', 'city street', 'supermarket'], 'WORDS READ 0 → 50,000,000 · HEADACHE 0% → 100%',
  'Average adult silent reading speed is roughly 240 words per minute (Brysbaert 2019, verify).',
  'Wear a blindfold in public', 'Live inside a library')
t('brain', 'iq-1929', 'What If You Had 500 IQ on Wall Street in 1929?',
  'You can see the crash coming months ahead.', 'You must say every prediction out loud before you act on it.',
  ['1929 trading floor', 'speakeasy', 'bank lobby'], 'PORTFOLIO $1,000 → $5,000,000 · PANIC 0% → 100%',
  'The Dow lost roughly 89% from its 1929 peak to its 1932 low (verify).',
  'Warn everyone and stay poor', 'Stay quiet and get rich')
t('brain', 'brain-100', 'What If Your Brain Ran at 100%?',
  'Full-power thinking: instant maths, perfect focus.', 'Your brain eats energy like a furnace; you must eat every 20 minutes or shut down.',
  ['school', 'pizza place', 'hospital'], 'BRAIN POWER 100% · ENERGY 100% → 3%',
  'The brain is about 2% of body weight but uses about 20% of the body’s resting energy (verify).',
  'Turn it down to 50% forever', 'Keep 100% and never stop eating')
t('brain', 'no-sleep', 'What If You Never Needed Sleep Again?',
  'Eight extra hours every day.', 'Everyone else is asleep while you’re awake, and the nights feel endless and lonely.',
  ['bedroom', '24-hour diner', 'empty city at night'], 'HOURS AWAKE 0 → 8,760 · LONELINESS 0% → 100%',
  'Randy Gardner stayed awake about 264 hours in 1964 (verify).',
  'Use the nights to get rich', 'Trade it back for normal sleep')
t('brain', 'solve-anything', 'What If You Could Solve Any Problem Instantly?',
  'Every puzzle, equation and mystery solved in seconds.', 'You can never explain how you got the answer, so nobody believes you.',
  ['university lecture hall', 'police station', 'TV studio'], 'PROBLEMS SOLVED 0 → 1,000 · CREDIBILITY 100% → 0%',
  'Fermat’s Last Theorem went unproven for about 358 years until Andrew Wiles in 1994–95 (verify).',
  'Prove it on live TV', 'Solve things secretly forever')

# ---------------- SOCIAL X-RAY: see what people hide ----------------
t('social', 'see-ratings', 'What If You Could See Everyone’s Rating of You?',
  'A number above every head: what they really think of you, 1–10.', 'They can see their rating of you too, and they know you can see it.',
  ['office', 'break room', 'after-work party'], 'AVERAGE RATING 7.2 → 2.1 → ?',
  'Research on “the liking gap” suggests people underestimate how much others like them after conversations (Boothby et al. 2018, verify).',
  'Turn the numbers off forever', 'Keep them and fix every low score')
t('social', 'hear-lies', 'What If You Could Hear Every Lie as a Buzz?',
  'Every lie anyone tells makes a loud buzz only you hear.', 'You can’t lie either; if you try, everyone hears your buzz.',
  ['family dinner', 'living room', 'car ride'], 'LIES DETECTED 0 → 47 · FAMILY TRUST 100% → ?',
  'Diary studies found people report telling about one to two lies a day on average (DePaulo et al. 1996, verify).',
  'Expose the biggest lie at the table', 'Pretend you heard nothing')
t('social', 'jealous-glow', 'What If You Could See Who’s Jealous of You?',
  'Jealous people glow green around you.', 'The more people glow, the more bad luck finds you.',
  ['wedding', 'dance floor', 'parking lot'], 'JEALOUSY 0% → 85% · LUCK 100% → 5%',
  'Find a solid psychology finding on envy and social comparison (e.g. Festinger’s social comparison theory, 1954).',
  'Give your best thing away', 'Keep it and risk the bad luck')
t('social', 'see-salaries', 'What If You Could See Everyone’s Salary Above Their Head?',
  'Every person’s exact income floats above them.', 'Everyone can see yours, including your boss and your friends.',
  ['office', 'job interview room', 'friend’s birthday'], 'YOUR SALARY $48,000 · AWKWARDNESS 0% → 100%',
  'Several US states now require salary ranges in job postings (e.g. Colorado from 2021; verify).',
  'Ask for a raise in front of everyone', 'Quit and start your own company')
t('social', 'friendship-timer', 'What If You Could See How Long You’ll Know Everyone?',
  'A countdown over each person: how long they’ll be in your life.', 'Your best friend’s timer says 3 days.',
  ['college orientation', 'dorm', 'bus stop'], 'TIMER 3 days → 0',
  'Research on friendship churn: e.g. a Dutch study suggesting people replace about half their network every seven years (Mollenhorst 2009, verify).',
  'Try to change the timer', 'Spend all 3 days with them')
t('social', 'thought-subtitles', 'What If Everyone’s Thoughts Appeared as Subtitles?',
  'You read people’s real thoughts like movie subtitles.', 'Your thoughts show as subtitles too, in a job interview.',
  ['job interview room', 'elevator', 'office'], 'INTERVIEW SCORE 50% → ?',
  'Interviewers form first impressions within minutes (find a fair, sourced figure).',
  'Tell the interviewer what they’re thinking', 'Close your eyes and think of nothing')
t('social', 'last-search', 'What If You Could See Everyone’s Last Google Search?',
  'The last thing anyone searched floats over their head.', 'Yours floats too, on a first date.',
  ['restaurant', 'cinema', 'street'], 'CRINGE 0% → 100% · DATE SCORE 5/10',
  'Google handles billions of searches per day (find a current, sourced figure).',
  'Laugh it off and show your search', 'Fake an emergency and leave')
t('social', 'crush-reveal', 'What If You Could See Everyone’s Secret Crush?',
  'An arrow points from each person to their crush.', 'Arrows point both ways, and everyone at the reunion can see them now.',
  ['10-year reunion hall', 'photo booth', 'parking lot'], 'ARROWS POINTING AT YOU 0 → 3',
  'Find a sourced finding about unrequited attraction or crush prevalence among adults.',
  'Follow the arrow', 'Leave the reunion early')
t('social', 'trust-bars', 'What If You Could See How Much People Trust You?',
  'A trust bar over everyone’s head.', 'Escape room with strangers: the bars drop every time someone gets scared.',
  ['escape room', 'hallway', 'control room'], 'TEAM TRUST 80% → 10% · TIMER 60:00 → 0:00',
  'Commercial escape rooms usually give teams 60 minutes (verify typical format).',
  'Take charge and risk the trust', 'Let the group vote on every move')
t('social', 'how-remembered', 'What If You Could See How People Remember You?',
  'A little movie plays above each person: their memory of you.', 'Most of them remember the worst thing you ever did.',
  ['high school reunion', 'old classroom', 'diner'], 'GOOD MEMORIES 50% → ?',
  'Negativity bias: people weigh bad events more than good (Baumeister et al. 2001, verify).',
  'Apologize to everyone', 'Make one big new memory tonight')

# ---------------- WRONG ERA: modern item, wrong century ----------------
t('era', 'phone-1969', 'What If Your Phone Was at the 1969 Moon Landing?',
  'Your phone has more computing power than all of mission control.', 'One battery charge, no chargers, and NASA thinks you’re a spy.',
  ['1969 mission control', 'NASA hallway', 'launch viewing stand'], 'BATTERY 100% → 1% · SUSPICION 0% → 100%',
  'Apollo Guidance Computer: about 2,048 words of RAM and a ~1 MHz-class clock (verify exact specs).',
  'Help fix a problem and get arrested', 'Stay hidden and just watch history')
t('era', 'lighter-stone-age', 'What If You Brought a Lighter to the Stone Age?',
  'Instant fire on demand: you become the tribe’s leader.', 'The lighter has limited fuel and nobody can ever refill it.',
  ['cave camp', 'forest', 'river valley'], 'FUEL 100% → 0% · STATUS LOW → CHIEF',
  'Evidence of controlled fire at Wonderwerk Cave dates to about one million years ago (verify).',
  'Teach them to make fire without it', 'Keep the secret and stay chief')
t('era', 'textbook-1500', 'What If You Brought a Science Textbook to the Year 1500?',
  'You know about gravity, germs and the solar system.', 'Saying any of it out loud gets you accused of heresy.',
  ['1500s town square', 'monastery library', 'royal court'], 'SUSPICION 0% → 100% · PAGES LEFT 300',
  'Copernicus published his heliocentric model in 1543 (verify).',
  'Give the book to a young scientist', 'Burn it and stay safe')
t('era', 'sanitizer-1847', 'What If You Brought Hand Sanitizer to an 1847 Hospital?',
  'You know germs cause infection, decades before anyone else.', 'One small bottle, and the doctors laugh at you.',
  ['1840s hospital ward', 'lecture theatre', 'street'], 'BOTTLE 100% → 0% · LIVES SAVED 0 → ?',
  'Ignaz Semmelweis showed handwashing cut deaths in a Vienna maternity ward in 1847 (verify figures).',
  'Use it all on one ward tonight', 'Convince one doctor to listen')
t('era', 'calculator-pyramids', 'What If You Brought a Calculator to Build the Pyramids?',
  'Perfect angles and maths in seconds.', 'Solar calculator, and the Pharaoh wants answers at night.',
  ['pyramid construction site', 'royal palace', 'quarry'], 'BLOCKS PLACED 0 → 2,300,000 · PHARAOH’S PATIENCE 100% → 0%',
  'The Great Pyramid of Giza is estimated at about 2.3 million blocks (verify).',
  'Reveal the calculator to the Pharaoh', 'Pretend the maths is your own genius')
t('era', 'sneakers-1896', 'What If You Ran the 1896 Olympic Marathon in Modern Sneakers?',
  'Modern carbon-plate running shoes in the first modern Olympics.', 'Every rule-breaking advantage raises the judges’ suspicion.',
  ['1896 Athens stadium', 'marathon road', 'village'], 'SHOE WEAR 0% → 100% · LEAD 0m → 2km',
  'Spyridon Louis won the 1896 Olympic marathon in about 2:58 (verify).',
  'Win and change history', 'Slow down and let Louis win')
t('era', 'maps-goldrush', 'What If You Had Google Maps in the 1849 Gold Rush?',
  'Satellite maps show exactly where to dig.', 'Your battery is dying and everyone wants to steal your “magic map.”',
  ['gold rush camp', 'river', 'saloon'], 'BATTERY 100% → 2% · GOLD 0oz → 400oz',
  'About 300,000 people came to California during the Gold Rush (verify).',
  'Share the map with the camp', 'Dig alone and get rich')
t('era', 'map-columbus', 'What If You Sailed With Columbus Holding a Modern World Map?',
  'You know exactly where the ship is and what’s ahead.', 'Columbus thinks you’re lying, and the crew is losing faith.',
  ['ship deck', 'captain’s cabin', 'island beach'], 'CREW TRUST 100% → 10% · DAYS AT SEA 0 → 36',
  'Columbus badly underestimated the distance westward to Asia (find sourced figures).',
  'Show Columbus the real map', 'Let history happen')
t('era', 'smartwatch-1903', 'What If You Wore a Smartwatch to the Wright Brothers’ First Flight?',
  'Speed, altitude and wind data on your wrist.', 'The Wrights want your “instrument,” and the battery won’t last.',
  ['Kitty Hawk beach', 'workshop shed', 'sand dunes'], 'BATTERY 100% → 0% · FLIGHT 0s → 12s',
  'The first powered flight on 17 Dec 1903 lasted 12 seconds over about 120 feet (verify).',
  'Give them the watch', 'Keep it and just watch history')
t('era', 'water-1854', 'What If You Brought Bottled Water to 1854 London?',
  'Clean water in a city with a deadly cholera outbreak.', 'Only 24 bottles, and a whole street of people who need them.',
  ['1850s London street', 'water pump', 'doctor’s office'], 'BOTTLES 24 → 0 · HOPE 0% → ?',
  'John Snow traced the 1854 Broad Street cholera outbreak to a water pump (verify).',
  'Help John Snow prove the pump is the cause', 'Hand out every bottle tonight')

json.dump({'version': 1, 'topics': T}, open('topics/bank.json', 'w'), indent=1, ensure_ascii=False)

names = {'brain': 'BRAIN BUFF', 'social': 'SOCIAL X-RAY', 'era': 'WRONG ERA'}
md = ['# Launch topic bank', '', 'Generated by `topics/make_bank.py`. Facts are leads to verify and cite at script time, not verified claims.', '']
for s in ['brain', 'social', 'era']:
    md += [f'## {names[s]}', '', '| ID | Title | Buff | Nerf | Meter | Short: A vs B |', '| --- | --- | --- | --- | --- | --- |']
    for x in [x for x in T if x['series'] == s]:
        md.append(f"| {x['id']} | {x['title']} | {x['buff']} | {x['nerf']} | {x['meter']} | A: {x['short_choice']['A']} / B: {x['short_choice']['B']} |")
    md.append('')
open('topics/BANK.md', 'w').write('\n'.join(md))
print(len(T), 'topics')
