import cv2, numpy as np, json, sys
cap = cv2.VideoCapture(sys.argv[1]); fs = []
while True:
    ok, fr = cap.read()
    if not ok: break
    fs.append(cv2.cvtColor(cv2.resize(fr, (96, 54), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.int16))
n = len(fs); D = lambda a, b: float(np.mean(np.abs(fs[a] - fs[b])))
bad = set()
for i in range(1, n - 1):
    for w in (1, 2, 3, 4, 6):
        a, b = i - 1, i + w
        if b >= n: continue
        base = D(a, b)
        inner = [min(D(j, a), D(j, b)) for j in range(i, i + w)]
        if min(inner) > 2.2 * base + 3:
            bad.update(range(i, i + w))
# tile check on every frame too
for i, g in enumerate(fs):
    b = [g[r*18:(r+1)*18, c*32:(c+1)*32] for r in range(3) for c in range(3)]
    if np.mean([np.mean(np.abs(b[0]-b[k])) for k in (1,3,4,8)]) < 7 and np.std(g) > 8: bad.add(i)
bad = sorted(bad)
json.dump({'bad': bad, 'n': n}, open(sys.argv[2], 'w'))
print(n, 'frames,', len(bad), 'flagged')
