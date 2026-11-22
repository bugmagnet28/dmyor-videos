import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 66.32; n = lambda x: x + HK; init(TOT)
# hook: real footsteps to the edge, slow-mo (steps and wind pitched down), gravel crumbles at the edge, three ghosts, the step, a drop into the hole
for k in range(2): STEP(.02 + k * .45, .22)
put(snd("steps", .55, 1.0, .01, .3, rate=.45), .55, .2); put(snd("wind", 0, 2.0, .3, .5, rate=.6), .4, .14)
put(snd("crumble", .3, 1.4, .05, .4, rate=.55), .8, .2)
for i in range(3): put(snd("shimmer", 0, .6, .05, .3, rate=.6), .9 + i * .35, .07)
POP(1.7, .14); put(snd("crumble", .4, .8, .01, .3), 2.4, .22); STEP(2.5, .26); put(snd("objfall", 0, .8, .005, .3), 2.58, .2)
put(snd("whoosh", 0, 1.0, .05, .3, rate=.8), 2.6, .24)
# one: bulb
put(snd("bubble", 0, .6, .003, .2), n(.3), .16); put(snd("switch", 0, .5, .005, .1), n(.6), .22); put(snd("chime", 0, 1.2, .02, .5), n(.65), .12); POP(n(.7))
# reasons
WH(n(3.6)); POP(n(1.25))
for t0 in [n(8.7), n(10.05), n(11.35)]: POP(t0, .16); put(snd("swipe", 0, .4, .005, .15), t0 - .05, .08)
put(snd("clock", 0, 1.4, .1, .4), n(10.2), .12); put(snd("rustle", 0, .6, .01, .2), n(12.5), .1)
for i in range(6): put(snd("woodthud", 0, .4, .003, .15), n(12.95) + i * .09, .08)
POP(n(12.9), .16)
# the same hole three times, subscription renewed
WH(n(14.25))
for i in range(3):
    t0 = n(15.0) + i * .85
    for k in range(2): STEP(t0 + k * .22, .14)
    put(snd("objfall", 0, .9, .003, .3), t0 + .52, .2); put(snd("woodthud", 0, .4, .003, .15), t0 + .75, .14); POP(t0 + .45, .14)
put(snd("rustle", 0, .6, .01, .2), n(17.9), .1); put(snd("send", 0, 1.0, .01, .3), n(18.25), .24); put(snd("uiclick", 0, .4, .005, .1), n(18.6), .14)
# see it coming
WH(n(19.95)); put(snd("bubble", 0, .6, .003, .2), n(20.6), .14); POP(n(21.5), .12)
for k in range(6): STEP(n(23.05) + k * .5, .14)
put(snd("woodthud", 0, .5, .003, .2), n(24.55), .18); POP(n(24.6)); POP(n(24.9), .16)
# plan out of the head
WH(n(25.75)); put(snd("bubble", 0, .6, .003, .2), n(25.9), .14); POP(n(26.6), .16); put(snd("swipe", 0, .9, .005, .2), n(27.6), .16); put(snd("paperdrop", 0, .5, .003, .15), n(28.85), .2)
for i in range(4): put(snd("bubble", 0, .4, .003, .15), n(29.8) + i * .5, .07)
POP(n(30.1)); CHK(n(32.6), .16); POP(n(32.6), .12)
# write it down
WH(n(33.85)); put(snd("typing", 1.0, .5, .02, .08), n(34.5), .14)
for i in range(3): put(snd("typing", 1.0, .45, .02, .08), n(35.9) + i * .45, .1)
for i in range(7): CHK(n(39.3) + i * .18, .14)
put(snd("whoosh", 0, 1.2, .02, .4), n(40.6), .18); put(snd("uiclick", 0, .4, .005, .1), n(41.3), .18); put(snd("uiclick", 0, .4, .005, .1), n(42.3), .14)
# two weeks
WH(n(42.75))
for i in range(14): TAP(n(43.6) + i * .06, .07)
POP(n(43.8), .1); POP(n(44.2), .1); put(snd("risershort", 0, 1.0, .05, .3), n(47.2), .12); POP(n(47.4)); put(snd("kick", 0, .6, .002, .3), n(48.45), .14); POP(n(48.6), .14)
put(snd("cardflip", .4, .5, .003, .15), n(51.6), .18); CHK(n(51.95), .16); POP(n(51.9))
# app + CTA
WH(n(52.15)); put(snd("swipe", 0, .9, .005, .2), n(52.4), .14); POP(n(54.4), .12); put(snd("swipe", 0, .4, .005, .15), n(55.3), .1); POP(n(55.4), .12)
for i in range(14): TAP(n(56.6) + i * .04, .06)
WH(n(58.95)); POP(n(59.26), .2); put(snd("chime", 0, 1.2, .02, .5), n(59.4), .12)
# payoff: plank drops, she walks across
P0 = n(60.3); put(snd("swipe", 0, .6, .005, .2), P0, .14); put(snd("woodthud", 0, .5, .003, .2), P0 + .45, .3); put(snd("kick", 0, .6, .002, .3), P0 + .45, .18)
for k in range(5): STEP(P0 + .6 + k * .48, .22)
finish(D, TOT)
