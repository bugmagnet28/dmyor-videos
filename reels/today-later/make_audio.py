import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 75.8; n = lambda x: x + HK; init(TOT)
# hook: two shots, whizz, extreme slow-mo with heartbeat, metallic hum, the collision
put(snd("kick", 0, .5, .002, .3), .0, .26); put(snd("kick", 0, .5, .002, .3), .04, .22); put(snd("heavyswing", 0, .5, .005, .2), .05, .24)
put(snd("warp", 0, 2.4, .01, 1.0), .22, .32); put(snd("subboom", 0, 2.0, .005, 1.0), .26, .22); put(snd("drone", 0, 2.2, .3, .3), .3, .22); put(snd("heartbeat", 0, 1.5, .01, .15), .8, .32)
POP(1.0, .14); POP(1.15, .14); put(snd("risershort", 0, 1.4, .05, .3), 1.2, .14)
put(snd("impact", 0, 1.4, .002, .6), 2.55, .3); put(snd("boulder", 0, .8, .002, .4), 2.55, .14); put(snd("whoosh", 0, 1.0, .05, .3), 2.6, .26); put(snd("shimmer", 0, .8, .05, .3), 2.62, .14)
# collide in your head
put(snd("bubble", 0, .5, .003, .2), HK + .1, .12)
for i in range(5): put(snd("woodthud", 0, .25, .002, .08), HK + .45 + i * .83, .06)
POP(n(3.38), .16); POP(n(4.9), .16)
# undefeated
WH(n(5.95)); put(snd("kick", 0, .5, .002, .3), n(7.7), .16); put(snd("chime", 0, 1.2, .02, .5), n(8.1), .14); POP(n(7.8)); put(snd("cardflip", .4, .5, .003, .15), n(9.7), .16); POP(n(9.9), .18)
put(snd("wind", 0, 1.8, .3, .6), n(11.4), .12); POP(n(12.6))
# thousands of choices
WH(n(13.35)); put(snd("risershort", 0, 1.2, .05, .3), n(14.4), .12); POP(n(14.5), .16)
for i in range(30): TAP(n(14.6) + i * .03, .04)
for t0 in [n(16.9), n(19.0), n(20.4)]: POP(t0, .15)
put(snd("send", 0, .8, .01, .3), n(19.0), .1); put(snd("swipe", 0, .5, .005, .2), n(20.4), .1)
for k in range(3): STEP(n(22.0) + k * .6, .1)
POP(n(22.6), .16)
# one chance
WH(n(23.35)); put(snd("shimmer", 0, 1.2, .1, .4), n(24.2), .14); POP(n(24.2)); POP(n(25.8), .14)
for i in range(4): put(snd("uiclick", 0, .3, .005, .1), n(27.3) + i * .26, .08)
# business: email, blocks build a shop
WH(n(28.35)); POP(n(28.9), .12); put(snd("typing", 1.0, .9, .02, .08), n(31.3), .1); POP(n(33.1)); put(snd("send", 0, 1.0, .01, .3), n(33.84), .24); put(snd("swipe", 0, .6, .005, .2), n(33.9), .14)
for i in range(12): put(snd("woodthud", 0, .3, .003, .1), n(36.1) + i * .19, .1)
put(snd("chime", 0, 1.2, .02, .5), n(38.3), .14); POP(n(39.2)); POP(n(41.0), .12)
# default
WH(n(42.75)); put(snd("risershort", 0, 1.4, .05, .3), n(44.4), .06); POP(n(44.6), .14); put(snd("kick", 0, .5, .002, .3), n(46.7), .16); put(snd("slowclap", 1.8, 2.0, .2, .6), n(46.9), .08); POP(n(47.0))
# show up: the note, the band
WH(n(48.05)); POP(n(48.6), .14); POP(n(48.8), .16); put(snd("check", 0, 1.2, .01, .3), n(50.2), .14)
put(snd("whoosh", 0, 1.2, .02, .4), n(53.3), .18); put(snd("uiclick", 0, .4, .005, .1), n(54.0), .18); put(snd("uiclick", 0, .4, .005, .1), n(54.6), .14)
# real: the tower of choices
WH(n(56.55))
for i in range(19): put(snd("woodthud", 0, .25, .003, .08), n(57.25) + i * .08, .07)
POP(n(59.3), .14); put(snd("chime", 0, 1.4, .02, .6), n(61.4), .18); POP(n(61.3), .16)
# app + CTA
WH(n(62.85)); put(snd("swipe", 0, .9, .005, .2), n(63.4), .14); POP(n(64.2), .14); put(snd("uiclick", 0, .4, .005, .1), n(65.45), .2)
WH(n(66.65)); put(snd("typing", 1.0, .6, .02, .08), n(67.2), .14); put(snd("send", 0, 1.0, .01, .3), n(67.9), .22)
# payoff: TODAY punches through LATER
P0 = n(69.6); put(snd("heavyswing", 0, .5, .005, .2), P0, .2); put(snd("impact", 0, 1.4, .002, .6), P0 + .5, .3); put(snd("rocksmall", 0, 1.0, .003, .4), P0 + .52, .2); put(snd("debris", 1.0, 1.6, .002, .8), P0 + .55, .14)
finish(D, TOT)
