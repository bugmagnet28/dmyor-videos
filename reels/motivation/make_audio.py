import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 66.7; n = lambda x: x + HK; init(TOT)
# hook: rocket roar at real speed, slow-mo roar pitched down, the MOTIVATION booster sputters out and drops, silence at the peak
put(snd("rocket", .25, .5, .02, .2), .0, .28)
put(snd("rocket", .75, 1.6, .05, .6, rate=.5), .35, .26)
put(snd("sputter", 0, 1.2, .01, .4, rate=.7), .9, .22); put(snd("kick", 0, .4, .002, .2), 1.15, .14); POP(1.05, .14)
put(snd("wind", 0, 1.4, .3, .5, rate=.6), 1.3, .12); put(snd("swipe", 0, .8, .005, .3, rate=.5), 1.2, .12)
put(snd("whoosh", 0, 1.0, .05, .3), 2.55, .22)
# plenty: gauge fills
put(snd("risershort", 0, 1.4, .05, .3), n(2.8), .14); POP(n(3.1)); POP(n(5.3), .12)
# lift-off, booster drops
WH(n(6.25)); put(snd("subdrop", 1.0, 2.5, .2, .8), n(8.0), .2); put(snd("wind", 0, 3.0, .3, .8), n(8.4), .14); POP(n(8.3)); put(snd("kick", 0, .5, .002, .3), n(10.95), .16); put(snd("swipe", 0, .6, .005, .2), n(11.0), .14); POP(n(11.1), .16)
# two weeks: gauge drains, clock
WH(n(12.75)); put(snd("cardflip", .4, .5, .003, .15), n(14.3), .16); put(snd("warp2", 0, 1.2, .1, .5), n(16.3), .1); POP(n(16.4)); POP(n(17.9)); put(snd("clock", 0, 1.8, .05, .4), n(20.9), .16); POP(n(20.9), .12)
# bus left; walk
WH(n(22.55)); put(snd("wind", 0, 2.0, .2, .6), n(24.0), .1); put(snd("whoosh", 0, 1.0, .05, .3), n(24.1), .12); POP(n(25.9))
for k in range(4): STEP(n(27.65) + k * .46, .2)
POP(n(27.7), .16)
# feeling vs proof
WH(n(28.75)); POP(n(32.2)); put(snd("bubble", 0, .5, .003, .2), n(33.2), .1); POP(n(33.8), .18)
for i in range(12): CHK(n(35.0) + i * .2, .1)
POP(n(35.1), .12); POP(n(36.7), .14)
# see it: ten yes, two waits, winning
WH(n(38.05)); POP(n(39.5), .14)
for i in range(10): CHK(n(41.9) + i * .07, .1)
POP(n(42.0)); put(snd("uiclick", 0, .4, .005, .1), n(43.7), .14); put(snd("uiclick", 0, .4, .005, .1), n(43.9), .14); POP(n(45.6), .14); put(snd("chime", 0, 1.4, .02, .6), n(47.2), .18); POP(n(47.2), .2)
# look back
WH(n(48.05)); POP(n(50.5), .12); put(snd("rustle", 0, .6, .01, .2), n(51.6), .1); put(snd("shimmer", 0, 1.2, .1, .4), n(51.9), .14); POP(n(51.9))
# app + CTA
WH(n(52.55)); put(snd("swipe", 0, .9, .005, .2), n(52.9), .14)
for i in range(12): TAP(n(54.4) + i * .05, .06)
POP(n(56.6), .16)
WH(n(58.15)); put(snd("typing", 1.0, .6, .02, .08), n(58.7), .14); put(snd("send", 0, 1.0, .01, .3), n(59.3), .22)
# payoff: ignition, to orbit
P0 = n(60.4); put(snd("kick", 0, .6, .002, .3), P0 + .2, .22); put(snd("subdrop", 1.0, 3.0, .05, 1.0), P0 + .2, .26); put(snd("wind", 0, 2.5, .2, .8), P0 + .4, .14); put(snd("chime", 0, 1.4, .02, .6), P0 + .5, .12)
finish(D, TOT)
