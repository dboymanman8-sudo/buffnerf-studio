import cv2, json, subprocess, sys, os
src, lst, fixdir, out = sys.argv[1:5]
bad = set(json.load(open(lst))['bad'])
cap = cv2.VideoCapture(src)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '30', '-i', '-',
                      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
i = r = 0
while True:
    ok, fr = cap.read()
    if not ok: break
    if i in bad:
        f = os.path.join(fixdir, f'f_{i:05d}.png')
        if os.path.exists(f): fr = cv2.imread(f); r += 1
    p.stdin.write(fr.tobytes()); i += 1
p.stdin.close(); p.wait()
print(i, 'frames written,', r, 'replaced')
