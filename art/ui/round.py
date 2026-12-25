"""Writes src/ui/hud/round.css: the two films of the chalk world, where everybody runs along one line round a violet stick.
    python art/ui/round.py
The picture is 52 wide and 26 high. Everybody has a place on the same path, so the line, the cord and the figures always fit together."""
import math, os

CX, CY, RX, RY = 27, 17.2, 12.5, 5.0   # the way round the stick, seen from a little above
X0 = -10                                # the path begins here, on the lower edge of the ellipse
SOCKET = (5.2, 6.6)
N = 2000
u = lambda v: f"calc(var(--u)*{v:.2f})"

table = [0.0]                           # length along the ellipse for each step of the angle
for i in range(1, N + 1):
    a, b = (math.pi / 2 - math.tau * k / N for k in (i - 1, i))
    table.append(table[-1] + math.hypot(RX * (math.cos(b) - math.cos(a)), RY * (math.sin(b) - math.sin(a))))
ROUND, STRAIGHT = table[-1], CX - X0


def turn(s):
    """How far round the stick, in rounds, for a place on the path."""
    s -= STRAIGHT
    if s <= 0: return 0
    k, r = divmod(s, ROUND)
    i = next(j for j in range(1, N + 1) if table[j] >= r - 1e-9)
    return k + (i - (table[i] - r) / (table[i] - table[i - 1])) / N


def at(s):
    if s <= STRAIGHT: return X0 + s, CY + RY
    a = math.pi / 2 - math.tau * turn(s)
    return CX + RX * math.cos(a), CY + RY * math.sin(a)


def place(name, s_of, size, seconds, steps=36):
    """A figure whose feet are on the path. In front of the stick it is a little larger, and above it."""
    rows = []
    for i in range(steps + 1):
        x, y = at(s_of(seconds * i / steps))
        rows.append((f"{100 * i / steps:.1f}", f"transform: translate({u(x - size / 2)}, {u(y - size * .93)}) scale({1 + (y - CY) * .022:.3f}); z-index: {3 if y >= CY else 1};"))
    return frames(name, shorter(rows))


def shorter(rows):
    """Without the ones in the middle of a rest."""
    return [r for i, r in enumerate(rows) if i in (0, len(rows) - 1) or not rows[i - 1][1] == r[1] == rows[i + 1][1]]


def ramp(t, t0, t1, a, b): return a if t <= t0 else b if t >= t1 else a + (b - a) * (t - t0) / (t1 - t0)


def frames(name, rows): return f"@keyframes {name} {{ " + " ".join(f"{p}% {{ {r} }}" for p, r in rows) + " }"


css = ["/* Written by art/ui/round.py. Do not change it by hand. */"]
d = f"M{X0} {CY + RY}H{CX}" + f"A{RX} {RY} 0 0 0 {CX} {CY - RY}A{RX} {RY} 0 0 0 {CX} {CY + RY}" * 3
TOTAL = STRAIGHT + 3 * ROUND


def line(name, tail, head, seconds, times):
    """The yellow line between two of them: one long dash that moves on. The numbers stay above zero, because an old Safari draws nothing below it."""
    rows = []
    for t in [0, *times, seconds]:
        a, b = tail(t), head(t)
        rows.append((f"{100 * t / seconds:.1f}", f"stroke-dasharray: {max(0.01, b - a):.2f} 600; stroke-dashoffset: {600 + max(0.01, b - a) - a:.2f};"))
    return frames(name, rows)


# --- The vacuum: he follows the line, his cord lies round the stick, it is too short, and the plug pops out.
D, GO, TIGHT, POP = 8, .4, 5.3, 6.0
CATCH = .125                            # so far round the cord touches the stick
v0, lead = 17, 17
v1 = STRAIGHT + ROUND * 1.14
him = lambda t: ramp(t, GO, TIGHT, v0, v1)
me = lambda t: ramp(t, GO, TIGHT, v0 + lead, v1 + lead)
css.append(place("r-v-me", me, 9, D))
css.append(place("r-v-him", him, 14, D))
css.append(line("r-v-line", him, me, D, (GO, TIGHT)))


def cord(name, a_of, b_of, on, seconds, steps=40):
    rows = []
    for i in range(steps + 1):
        t = seconds * i / steps
        (ax, ay), (bx, by) = a_of(t), b_of(t)
        front = 2 if by >= CY else 1
        rows.append((f"{100 * i / steps:.1f}", f"transform: translate({u(ax)}, {u(ay)}) rotate({math.degrees(math.atan2(by - ay, bx - ax)):.1f}deg) scaleX({math.hypot(bx - ax, by - ay) / 10:.3f}); opacity: {1 if on(t) else 0}; z-index: {front};"))
    return rows


back = lambda t: (at(him(t))[0], at(him(t))[1] - 2.6)
touch = next(t / 100 for t in range(800) if turn(him(t / 100)) >= CATCH)
left_of = (CX - 1.9, CY - 1.0)


def way(rows, name):
    """An angle never jumps from 180 to -180."""
    out, last, add = [], None, 0
    for p, r in rows:
        a = float(r.split("rotate(")[1].split("deg")[0]) + add
        while last is not None and a - last > 180: a -= 360; add -= 360
        while last is not None and a - last < -180: a += 360; add += 360
        last = a
        out.append((p, r.split("rotate(")[0] + f"rotate({a:.1f}deg" + r.split("deg", 1)[1]))
    return frames(name, shorter(out))


css.append(way(cord("r-v-one", lambda t: SOCKET, lambda t: back(t) if t < touch else left_of, lambda t: t < POP, D), "r-v-one"))


def edge(t):
    x, y = back(t)
    a = math.atan2((y - CY) / RY, (x - CX) / RX)
    return CX + 2.0 * math.cos(a), CY - 1.0 + .8 * math.sin(a)


css.append(way(cord("r-v-two", edge, back, lambda t: touch <= t < POP, D), "r-v-two"))
pc = lambda t: f"{100 * t / D:.1f}"
when = lambda k: next(t / 100 for t in range(800) if turn(him(t / 100)) >= k)
half = 6.4                              # length of the front half of a winding
css.append(frames("r-v-coil", [(f"0%, {pc(touch)}", f"stroke-dashoffset: {half}; opacity: 1;"), (pc(when(.30)), "stroke-dashoffset: 0; opacity: 1;"), (pc(POP), "stroke-dashoffset: 0; opacity: 1;"), (f"{pc(POP + .05)}%, 100", "stroke-dashoffset: 0; opacity: 0;")]).replace("%%", "%"))
css.append(frames("r-v-coil2", [(f"0%, {pc(when(.80))}", f"stroke-dashoffset: {half}; opacity: 1;"), (pc(when(.99)), "stroke-dashoffset: 0; opacity: 1;"), (pc(POP), "stroke-dashoffset: 0; opacity: 1;"), (f"{pc(POP + .05)}%, 100", "stroke-dashoffset: 0; opacity: 0;")]))
# He drives to the right in front of the stick, and to the left behind it.
r1, r2 = when(.25), when(.75)
side = lambda on: "opacity: 1;" if on else "opacity: 0;"
for name, right in (("r-v-right", True), ("r-v-left", False)):
    css.append(frames(name, [(f"0%, {pc(r1)}", side(right)), (f"{pc(r1 + .02)}%, {pc(r2)}", side(not right)), (f"{pc(r2 + .02)}%, {pc(POP)}", side(right)), (f"{pc(POP + .02)}%, 100", side(False))]))
css.append(frames("r-v-down", [(f"0%, {pc(POP)}", side(False)), (f"{pc(POP + .02)}%, 100", side(True))]))
css.append(frames("r-v-shake", [(f"0%, {pc(TIGHT - .35)}", "transform: none;")] + [(pc(TIGHT - .3 + k * .1), f"transform: translateX({(-1) ** k * 3}%) rotate({(-1) ** k * 2}deg);") for k in range(10)] + [(pc(POP + .05), "transform: translateY(-14%) scale(1.06, .92);"), (pc(POP + .25), "transform: none;"), (pc(6.75), "transform: none;"), (pc(6.95), "transform: scale(1.06, .9);"), (pc(7.5), "transform: translateY(-46%) rotate(-8deg);"), ("100", "transform: translateY(-60%) rotate(-8deg);")]))
sx, sy = SOCKET
# While it is in the socket nobody sees its pins.
inside, whole = "clip-path: inset(-20% 34% -20% -20%);", "clip-path: inset(-20% -20% -20% -20%);"
px, py = sx - 2.4, sy - 3
css.append(frames("r-v-plug", [(f"0%, {pc(TIGHT - .3)}", f"transform: translate({u(px)}, {u(py)}) rotate(180deg); {inside}")] + [(pc(TIGHT - .2 + k * .1), f"transform: translate({u(px + .35 * (k % 2))}, {u(py)}) rotate({180 + (-1) ** k * 7}deg); {inside}") for k in range(8)] + [(pc(POP), f"transform: translate({u(px + 1)}, {u(py)}) rotate(184deg); {whole}"), (pc(POP + .15), f"transform: translate({u(sx + 6)}, {u(sy - 5.4)}) rotate(330deg) scale(1.25); {whole}"), (pc(POP + .5), f"transform: translate({u(sx + 11)}, {u(14.5)}) rotate(540deg); {whole}"), (pc(POP + .62), f"transform: translate({u(sx + 12)}, {u(12.8)}) rotate(560deg); {whole}"), (f"{pc(POP + .74)}%, 100", f"transform: translate({u(sx + 12.6)}, {u(14.8)}) rotate(565deg); {whole}")]))
css.append(frames("r-v-tug", [(f"0%, {pc(TIGHT - .3)}", "filter: none;"), (f"{pc(TIGHT)}%, {pc(POP)}", "filter: brightness(1.25);"), ("100", "filter: none;")]))
hx, hy = at(v1)
css.append(frames("r-v-hand", [(f"0%, {pc(6.35)}", f"transform: translate({u(hx - 5)}, {u(-9)}); opacity: 0;"), (pc(6.45), f"transform: translate({u(hx - 5)}, {u(-6)}); opacity: 1;"), (pc(6.85), f"transform: translate({u(hx - 5)}, {u(3.2)}); opacity: 1;"), (pc(6.98), f"transform: translate({u(hx - 5)}, {u(4.2)}) scale(.92); opacity: 1;"), (pc(7.5), f"transform: translate({u(hx - 5)}, {u(-2.4)}) scale(.92); opacity: 1;"), ("100", f"transform: translate({u(hx - 5)}, {u(-4.2)}) scale(.92); opacity: 1;")]))

# --- The first wave: three sneaks toddle after the line like ducklings, and get dizzy.
E, T0, SPEED = 6, .4, 17.5
DIZZY = 292 / 360
lags = (9, 14, 19)
start = 34
done = [T0 + (STRAIGHT + DIZZY * ROUND + .9 * i - (start - lag)) / SPEED for i, lag in enumerate(lags)]
stop = max(done) + .1
goes = lambda t, end: SPEED * (min(t, end) - T0 if t > T0 else 0)
css.append(place("r-d-me", lambda t: start + goes(t, stop), 9, E))
css.append(line("r-d-line", lambda t: start - 22 + goes(t, stop), lambda t: start + goes(t, stop), E, (T0, stop)))
pe = lambda t: f"{100 * t / E:.1f}"
for i, lag in enumerate(lags):
    # Dizzy ones fall one beside the other, not on one heap.
    css.append(place(f"r-d-{i + 1}", lambda t, lag=lag, i=i: start - lag + goes(t, done[i]) - i * 6.2 * ramp(t, done[i], done[i] + .25, 0, 1), 8.4, E))
    css.append(frames(f"r-d-spin{i + 1}", [(f"0%, {pe(done[i])}", "transform: none;"), (pe(done[i] + .12), "transform: translateY(-16%) scale(1.1, .86);")] + [(pe(done[i] + .3 + k * .3), f"transform: rotate({(-1) ** k * 12}deg);") for k in range(int((E - done[i] - .3) / .3))] + [("100", "transform: none;")]))
    css.append(frames(f"r-d-star{i + 1}", [(f"0%, {pe(done[i])}", "opacity: 0; transform: translateX(-90%);")] + [(pe(done[i] + .1 + k * .3), f"opacity: 1; transform: translate({(-90, 0, 90, 0)[k % 4]}%, {(0, 30, 0, -30)[k % 4]}%);") for k in range(int((E - done[i] - .1) / .3))] + [("100", "opacity: 1; transform: translateX(-90%);")]))

# --- The sign: round and round. `--w` is 1 or -1, the way that the arrow on the floor goes.
rows, rows2 = [], []
for i in range(17):
    a = math.pi / 2 - math.tau * i / 16
    c, s = math.cos(a), math.sin(a)
    rows.append((f"{100 * i / 16:.2f}", f"transform: translate(calc(var(--w, 1) * {108 * c:.1f}%), {40 * s:.1f}%) scale({1 + .14 * s:.3f}); z-index: {3 if s >= -.05 else 1};"))
css.append(frames("r-orbit", rows))
css.append(frames("r-arc", [("0", "stroke-dashoffset: 140;"), ("100", "stroke-dashoffset: 40;")]))

path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "ui", "hud", "round.css")
open(path, "w").write("\n".join(css) + "\n")
print("path:", d)
print(f"length {TOTAL:.1f}, touch {touch}, dizzy {done}, size {os.path.getsize(path)}")
