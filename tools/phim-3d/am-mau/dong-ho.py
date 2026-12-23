import os; os.environ['DAI'] = '62'
from goc import *
HA = [(0, [38, 50, 57, 62, 65, 69]), (9.4, [34, 46, 53, 58, 62, 65]), (18.6, [31, 43, 50, 55, 58, 62]), (27.5, [38, 50, 57, 62, 65, 69]), (34, [41, 48, 53, 57, 60, 65]), (39.6, [34, 46, 53, 57, 62, 65]), (48.8, [36, 48, 55, 60, 64, 67]), (55.6, [38, 50, 57, 62, 66, 69, 74]), (62, [])]
dem(HA, [(0, .3), (3, .9), (8.6, .7), (10, 1.5), (18, 1.1), (30, 1.2), (39, .9), (47, 1.), (51, 1.5), (55.8, 1.6), (59, 1.), (62, 0)], g=.012, sang=1.75)
rai(HA, 12, 28, .5, [(12, .022), (18, .034), (28, .026)]); rai(HA, 29.5, 39, .25, [(29.5, .010), (33, .024), (39, .010)], kieu='gay'); rai(HA, 48.5, 61, .5, [(48.5, .016), (54, .036), (61, .016)])
sub([(0, 36.7), (9.4, 29.1), (18.6, 49), (27.5, 36.7), (39.6, 29.1), (48.8, 32.7), (55.6, 36.7), (62, 36.7)], [(0, 0), (3, .06), (9.6, .16), (14, .10), (28, .12), (39, .15), (47, .14), (55.6, .2), (59, .08), (62, 0)])
gio(200, 1500, [(0, 0), (9.2, 0), (10.4, .07), (13.5, .015), (20, .006), (49, .006), (51.5, .05), (55, .01), (62, 0)], run=2)
# nhịp tích tắc tính cùng công thức với hình (8 nhịp mỗi giây, chậm lại ở bộ thoát)
TOC = [(0, 1), (7.6, 1), (9.6, 0), (28.2, 0), (29.6, 1), (38.4, 1), (40, .085), (47.6, .085), (49.4, 1), (62, 1)]
def tocT(x):
    i = np.clip(np.searchsorted([a for a, _ in TOC], x, 'right') - 1, 0, len(TOC) - 2); a = np.array(TOC); u = np.clip((x - a[i, 0]) / (a[i + 1, 0] - a[i, 0]), 0, 1); return a[i, 1] + (a[i + 1, 1] - a[i, 1]) * (u * u * (3 - 2 * u))
x = np.arange(0, 62, 1 / 4800); bt = np.concatenate([[0], np.cumsum(tocT(x[:-1] + .5 / 4800)) / 4800]) * 8 + .35
nhip = [np.interp(n, bt, x) for n in range(1, int(bt[-1]) + 1)]
tk = mau('tick1')[:int(.12 * SR)]; tk = chuan(loc(tk, 900)); A = np.interp(np.arange(0, len(tk) - 1, 1.5), np.arange(len(tk)), tk); B = np.interp(np.arange(0, len(tk) - 1, 1.25), np.arange(len(tk)), tk); nang = mau('ru-lock-open-1', 1.3)
da, db = dinh(A), dinh(B)
for i, t in enumerate(nhip):
    v_ = tocT(np.array([t]))[0]; cham = 1 - v_; g = np.interp(t, [0, 5, 9, 29, 33, 39, 41, 47, 50, 56, 62], [.10, .12, .10, .03, .07, .10, .34, .34, .07, .12, .13])
    dat(B if i % 2 else A, t - (db if i % 2 else da), g, pan=.15 if i % 2 else -.15, v=.25 + .7 * cham)
    if cham > .8: u = np.arange(int(.5 * SR)) / SR; dat(sum(np.sin(2 * np.pi * f * u) * np.exp(-u * k) for f, k in [(2350, 16), (3710, 24), (5320, 34)]) * np.minimum(1, u / .002), t, .028, v=1.); trong(t, .16, 58, .5)
print(len(nhip), [round(t, 2) for t in nhip if 40 < t < 47])
# lật mặt, bung, bay sát, ráp
go('sk-air-whoosh', 7.2, .22, .55, v=.6); keo(9.9, .20); go('vut_deep', 10.1, .34, .6, v=.7); go('sk-distant-bass-boom', 10.2, .5, .6, v=.9)
for i in range(70): t0 = 9.9 + 3.6 * R.random() ** 1.5; u = np.arange(int(.35 * SR)) / SR; f = R.uniform(2200, 7400); dat((np.sin(2 * np.pi * f * u) + .5 * np.sin(2 * np.pi * f * 1.52 * u)) * np.exp(-u * R.uniform(12, 30)) * np.minimum(1, u / .001), t0, R.uniform(.008, .026), pan=R.uniform(-.85, .85), v=1.)
for t, k in [(10.0, .8), (10.35, .95), (10.8, 1.1), (11.3, 1.25)]: go('ru-lock-open-2', t, .12, k, pan=R.uniform(-.5, .5), v=.6)
go('sk-air-whoosh', 21.4, .16, .5, v=.6); go('kl_creak2', 23.6, .05, .8, v=.6); go('ru-lock-open-1', 27.6, .20, 1., v=.5); go('sk-deep-bass-thump', 27.8, .28, .7, v=.6)
go('sk-air-whoosh', 33.2, .14, .6, v=.6); go('sk-reverse-whoosh', 39.4, .16, .5, v=.7); go('sk-deep-bass-thump', 40, .4, .5, v=.9); go('sk-air-whoosh', 48.8, .18, .55, v=.6)
lai = [0, .05, .1, .30, .35, .42, .45, .5, .5, .53, .56, .59, .62, .65, .60, .68, .85]
for i, c in enumerate(lai): t = 49.2 + c * 4.2 + 1.22; go(['ru-lock-open-1', 'sk-small-padlock-opening', 'sk-light-switch-click'][i % 3], t, .13 + (.12 if c in (.0, .35, .30, .68) else 0), .9 + .03 * i, pan=.5 * np.sin(i * 2.1), v=.45)
keo(54, .18); go('sk-deep-bass-thump', 54.05, .5, .6, v=.8); go('ru-slam-1', 54.05, .14, 1.2, v=.6); go('sk-air-whoosh', 55.6, .22, .55, v=.6)
ket_thuc('dong-ho', hut=2.)
