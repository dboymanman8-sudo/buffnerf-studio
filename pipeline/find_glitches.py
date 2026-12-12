import cv2, numpy as np, json, sys
cap = cv2.VideoCapture(sys.argv[1]); fs = []
while True:
    ok, fr = cap.read()
    if not ok: break
    fs.append(cv2.cvtColor(cv2.resize(fr, (96, 54), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.int16))
n = len(fs); D = lambda a, b: float(np.mean(np.abs(fs[a] - fs[b])))
bad = set()
for i in range(2, n - 2):
    for w in (1, 2):  # glitch runs of 1 or 2 frames
        a, b = i - 1, i + w
        if b >= n: continue
        base = D(a, b)
        inner = [min(D(j, a), D(j, b)) for j in range(i, i + w)]
        if min(inner) > 3 * base + 4:
            bad.update(range(i, i + w))
bad = sorted(bad)
json.dump({'bad': bad, 'n': n}, open(sys.argv[2], 'w'))
print(n, 'frames,', len(bad), 'spikes')
