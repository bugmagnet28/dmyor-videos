import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 63.52; n = lambda x: x + HK; init(TOT)
# hook: crowd and sprinting feet at real speed, then slow-mo (crowd, breath and steps pitched down), inches from the ribbon, rewind snap back to the start
put(snd("crowd", 2.0, .45, .05, .1), .0, .22)
for k in range(3): STEP(.02 + k * .16, .2)
put(snd("crowd", 2.45, 1.8, .05, .4, rate=.45), .4, .22); put(snd("breathing", .4, 1.8, .1, .4, rate=.6), .45, .2)
for k in range(3): put(snd("steps", .55, .7, .005, .2, rate=.5), .6 + k * .55, .12)
POP(1.0, .14); put(snd("warp2", 0, .6, .005, .3), 2.25, .3); put(snd("swipe", 0, .5, .005, .2), 2.28, .22); put(snd("cardflip", .4, .5, .003, .15), 2.4, .2); put(snd("kick", 0, .5, .002, .3), 2.42, .14)
put(snd("whoosh", 0, 1.0, .05, .3), 2.5, .22)
# laps
for i in range(4):
    t0 = HK + i * 1.15
    for k in range(5): STEP(t0 + k * .18, .1)
    put(snd("warp2", 0, .35, .005, .15), t0 + 1.05, .12); put(snd("cardflip", .4, .4, .003, .1), t0 + 1.1, .12)
# you know
WH(n(4.25)); POP(n(6.9), .16)
for t0 in [n(8.42), n(10.62), n(13.1)]: put(snd("swipe", 0, .4, .005, .15), t0 - .05, .1); POP(t0, .16)
# in your head -> zero
WH(n(14.95)); put(snd("bubble", 0, .6, .003, .2), n(18.6), .14); POP(n(18.7)); POP(n(20.2), .16); put(snd("bubble", 0, .6, .003, .2), n(22.6), .2); put(snd("whoosh", 0, .6, .02, .2), n(22.6), .12)
put(snd("kick", 0, .6, .002, .3), n(23.9), .2); POP(n(24.0))
# same plan
WH(n(24.25))
for t0 in [n(24.94), n(25.92), n(27.18), n(28.4)]: put(snd("paperdrop", 0, .4, .003, .1), t0 + .3, .16)
put(snd("shimmer", 0, .8, .05, .3), n(27.3), .1); put(snd("stamp", .4, .8, .003, .3), n(30.0), .28)
# last attempt board, the week falls apart, plan around
WH(n(31.6))
for i in range(28): TAP(n(33.3) + i * .04, .05)
POP(n(33.4), .14); POP(n(35.1), .12); POP(n(36.3), .12); POP(n(37.9), .14)
for i in range(7): put(snd("woodthud", 0, .3, .003, .1), n(38.9) + i * .06, .08)
POP(n(42.22), .2); put(snd("risershort", 0, 1.0, .05, .3), n(42.8), .12); put(snd("chime", 0, 1.0, .02, .4), n(43.6), .12); POP(n(43.0))
# two start lines
WH(n(43.85)); POP(n(45.6), .14); POP(n(47.1), .16)
for k in range(3): STEP(n(47.2) + k * .42, .18)
# app + CTA
WH(n(48.85)); put(snd("swipe", 0, .9, .005, .2), n(49.2), .14); POP(n(49.8), .12)
for i in range(21): TAP(n(50.7) + i * .03, .05)
POP(n(53.0), .14)
WH(n(54.95)); put(snd("typing", 1.0, .6, .02, .08), n(55.5), .14); put(snd("send", 0, 1.0, .01, .3), n(56.2), .22)
# payoff: attempt 5 breaks the ribbon
P0 = n(57.3)
for k in range(8): STEP(P0 + k * .22, .18)
put(snd("rip", 0, .8, .003, .2), P0 + 1.05, .26); put(snd("popper", 0, 1.0, .002, .4), P0 + 1.1, .2); put(snd("slowclap", 6.0, 2.5, .2, .8), P0 + 1.2, .1); put(snd("chime", 0, 1.4, .02, .6), P0 + 1.2, .14)
finish(D, TOT)
