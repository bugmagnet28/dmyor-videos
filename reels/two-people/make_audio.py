import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 64.94; n = lambda x: x + HK; init(TOT)
# hook: bowstrings release, arrows whistle, speed ramp, heartbeat, the tilted one, dive
put(snd("swipe", 0, .5, .005, .2), .0, .22); put(snd("swipe", 0, .5, .005, .2), .05, .18); put(snd("heavyswing", 0, .7, .005, .3), .1, .2)
put(snd("warp", 0, 2.2, .01, 1.0), .26, .3); put(snd("subboom", 0, 2.0, .005, 1.0), .3, .2); put(snd("drone", 0, 2.0, .3, .3), .35, .18); put(snd("heartbeat", 0, 1.45, .01, .15), .85, .3)
POP(1.1, .16); put(snd("heavyswing", 0, .5, .005, .2), 2.3, .16); put(snd("whoosh", 0, 1.0, .05, .3), 2.6, .26); put(snd("risershort", .4, .6, .05, .2), 2.7, .14)
# same goal
put(snd("cardflip", .4, .5, .003, .15), n(1.9), .16); POP(n(3.36)); POP(n(4.4)); put(snd("switch", 0, .5, .005, .1), n(5.9), .2); put(snd("chime", 0, 1.0, .02, .4), n(6.0), .1)
# difference / not willpower
WH(n(7.05)); POP(n(7.8), .18); put(snd("woodthud", 0, .5, .003, .2), n(8.9), .14); put(snd("kick", 0, .5, .002, .3), n(9.0), .12); POP(n(9.0))
# week 3, both skip
WH(n(11.25)); put(snd("cardflip", .4, .5, .003, .15), n(10.9), .14); put(snd("rustle", 0, .6, .01, .2), n(12.6), .1); POP(n(12.9), .1); POP(n(12.95), .1); POP(n(14.3), .14)
put(snd("stamp", .4, .8, .003, .3), n(15.6), .22); put(snd("stamp", .4, .8, .003, .3), n(15.72), .18)
# the first: plan wilts
WH(n(16.55)); POP(n(18.0)); put(snd("risershort", 0, 1.2, .05, .3), n(20.0), .06); put(snd("rustle", 0, .8, .01, .3), n(20.2), .1); POP(n(20.4), .12)
# the second: opens the plan, 14 done 1 missed, nods, steps
WH(n(21.35)); put(snd("swipe", 0, .6, .005, .2), n(22.7), .14); POP(n(22.8), .12)
for i in range(15): TAP(n(24.2) + i * .06, .06)
POP(n(24.4), .14); POP(n(25.95), .12); put(snd("rustle", 0, .5, .01, .2), n(27.4), .08); POP(n(28.0))
for k in range(4): STEP(n(29.95) + k * .46, .2)
POP(n(30.4), .14)
# futures
WH(n(31.25)); POP(n(31.9), .16); put(snd("risershort", 0, 1.2, .05, .3), n(32.6), .12); put(snd("chime", 0, 1.2, .02, .5), n(33.9), .14); POP(n(33.8), .1)
# plot twist, bookkeeping
WH(n(34.75)); put(snd("stamp", .4, .8, .003, .3), n(35.4), .28); POP(n(37.0), .14); put(snd("cardflip", .4, .5, .003, .15), n(38.6), .18)
for i in range(14): CHK(n(39.3) + i * .06, .08)
POP(n(39.1), .16)
# proof
WH(n(39.75)); POP(n(40.3), .14); POP(n(40.8)); put(snd("shimmer", 0, 1.4, .1, .5), n(42.8), .1); POP(n(42.9)); POP(n(45.4))
put(snd("bubble", 0, .5, .003, .2), n(47.4), .14); put(snd("wind", 0, 1.6, .2, .5), n(47.5), .08); POP(n(47.6), .12); POP(n(49.4), .12); put(snd("kick", 0, .5, .002, .3), n(50.7), .2); POP(n(50.7), .2)
# app + CTA
WH(n(50.85)); put(snd("swipe", 0, .9, .005, .2), n(51.3), .14); POP(n(53.4), .12); POP(n(54.3), .12)
for i in range(15): TAP(n(55.9) + i * .04, .05)
WH(n(57.05)); POP(n(57.38), .2); put(snd("chime", 0, 1.2, .02, .5), n(57.5), .12)
# payoff: thunk, thunk
P0 = n(58.7); put(snd("heavyswing", 0, .5, .005, .2), P0, .2); put(snd("woodthud", 0, .5, .003, .2), P0 + .45, .3); put(snd("kick", 0, .6, .002, .3), P0 + .45, .2); put(snd("woodthud", 0, .5, .003, .2), P0 + .47, .22); put(snd("chime", 0, 1.4, .02, .6), P0 + .55, .14)
finish(D, TOT)
