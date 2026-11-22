import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 72.56; n = lambda x: x + HK; init(TOT)
# hook: hum of hovering boxes, box 1 rattles faster, light leaks, burst
put(snd("drone", 0, 2.4, .3, .3), 0, .18); put(snd("warp", 0, 2.4, .01, 1.0), .26, .26); put(snd("heartbeat", 0, 1.45, .01, .15), .85, .28)
for i in range(14): put(snd("woodthud", 0, .2, .002, .08), .3 + i * (.16 - i * .006), .04 + i * .006)
put(snd("shimmer", 0, 1.6, .2, .4), 1.2, .14); put(snd("risershort", 0, 1.2, .05, .3), 1.35, .14)
put(snd("popper", 0, 1.0, .002, .4), 2.55, .26); put(snd("kick", 0, .6, .002, .3), 2.55, .2); put(snd("chime", 0, 1.2, .02, .5), 2.6, .16)
put(snd("whoosh", 0, 1.0, .05, .3), 2.62, .24)
# boxes
for i in range(3): POP(n(1.0) + i * .3, .12)
POP(n(5.5), .16); put(snd("shimmer", 0, .8, .05, .3), n(5.4), .1)
# 1 picture
WH(n(6.65)); put(snd("popper", 0, .8, .002, .3), n(7.1), .16); POP(n(8.1), .16); put(snd("woodthud", 0, .4, .003, .15), n(10.8), .12); POP(n(11.0))
put(snd("swipe", 0, .6, .005, .2), n(12.5), .14); put(snd("chime", 0, 1.2, .02, .5), n(12.7), .14); POP(n(13.0))
for k in range(9): STEP(n(13.2) + k * .32, .08)
POP(n(17.1), .14)
# 2 steps
WH(n(19.3)); put(snd("popper", 0, .8, .002, .3), n(19.95), .16); POP(n(21.3), .16); put(snd("kick", 0, .6, .002, .3), n(23.2), .16); put(snd("woodthud", 0, .5, .003, .2), n(23.25), .16); POP(n(23.5))
for k in range(3): put(snd("rustle", 0, .3, .01, .1), n(23.65) + k * .45, .08)
put(snd("woodthud", 0, .4, .003, .15), n(24.85), .14); STEP(n(25.45), .2); STEP(n(25.85), .2); POP(n(25.6))
# 3 record
WH(n(30.35)); put(snd("popper", 0, .8, .002, .3), n(31.0), .16); put(snd("swipe", 0, .6, .005, .2), n(31.6), .14); POP(n(31.9))
for i in range(14): CHK(n(34.0) + i * .07, .1)
put(snd("whoosh", 0, 1.2, .02, .4), n(34.6), .16); put(snd("uiclick", 0, .4, .005, .1), n(35.2), .16); put(snd("uiclick", 0, .4, .005, .1), n(36.4), .14)
# only number one, in the head; a wish
WH(n(36.75)); put(snd("bubble", 0, .6, .003, .2), n(40.4), .14); POP(n(40.6)); POP(n(42.3)); put(snd("shimmer", 0, 1.4, .1, .5), n(44.6), .16); POP(n(44.9))
# slip
WH(n(46.25)); POP(n(46.95), .16)
for k in range(5): STEP(n(46.95) + k * .48, .16)
put(snd("objfall", 0, .8, .003, .3), n(49.35), .2); put(snd("rustle", 0, .6, .01, .2), n(49.4), .14); POP(n(50.0)); put(snd("rustle", 0, .5, .01, .2), n(51.3), .1); POP(n(51.5))
# all three
WH(n(52.55))
for i in range(3): POP(n(53.0) + i * .25, .14); put(snd("popper", 0, .6, .002, .2), n(53.3) + i * .25, .1)
POP(n(55.8), .16)
# app + CTA
WH(n(57.05)); put(snd("swipe", 0, .9, .005, .2), n(57.4), .14)
for t0 in [n(59.5), n(60.4), n(62.8)]: POP(t0, .13)
WH(n(64.35)); put(snd("typing", 1.0, .7, .02, .08), n(64.92), .14); put(snd("send", 0, 1.0, .01, .3), n(65.6), .22)
# payoff: open, snap into PLAN
P0 = n(66.1)
for i in range(3): put(snd("popper", 0, .6, .002, .2), P0 + .1 + i * .2, .14)
put(snd("swipe", 0, .6, .005, .2), P0 + 1.2, .14); put(snd("kick", 0, .6, .002, .3), P0 + 1.65, .22); put(snd("chime", 0, 1.4, .02, .6), P0 + 1.7, .16)
finish(D, TOT)
