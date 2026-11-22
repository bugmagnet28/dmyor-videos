import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 63.56; n = lambda x: x + HK; init(TOT)
# hook: kick, crowd hush, speed ramp, the dive, FREEZE, REPLAY stamp, hard rewind
put(snd("kick", 0, .4, .002, .2), .0, .26); put(snd("swipe", 0, .5, .005, .2), .05, .16)
put(snd("warp", 0, 1.8, .01, .8), .26, .3); put(snd("subboom", 0, 1.6, .005, .8), .3, .2); put(snd("heartbeat", 0, 1.1, .01, .15), .8, .3); put(snd("drone", 0, 1.6, .3, .3), .35, .18)
put(snd("rustle", 0, .6, .01, .2), 1.0, .12); POP(1.0, .14)
put(snd("stamp", .4, .8, .003, .3), 1.9, .3); put(snd("kick", 0, .5, .002, .3), 1.9, .2)
put(snd("warp2", 0, .8, .005, .3), 2.45, .32); put(snd("swipe", 0, .5, .005, .2), 2.5, .2); put(snd("whoosh", 0, .8, .05, .3), 2.6, .24)
# forward / look back
for k in range(4): STEP(HK + k * .46, .16)
POP(n(1.0)); put(snd("rustle", 0, .5, .01, .2), n(4.4), .1); put(snd("shimmer", 0, 1.0, .1, .4), n(4.6), .12); POP(n(4.8), .16)
# coach, replay on TV
WH(n(5.95)); put(snd("cardflip", .4, .5, .003, .15), n(7.8), .14); POP(n(7.9)); put(snd("switch", 0, .5, .005, .1), n(10.5), .2); put(snd("warp2", 0, .5, .005, .2), n(10.6), .12); POP(n(10.8))
POP(n(12.2), .14); POP(n(13.74), .16)
# no replay, just memory
WH(n(14.65)); put(snd("wind", 0, 1.6, .1, .4), n(15.5), .1); put(snd("switch", 0, .5, .005, .1), n(17.6), .16); put(snd("bubble", 0, .6, .003, .2), n(17.7), .14)
for i in range(20): TAP(n(19.6) + i * .04, .05)
POP(n(20.5)); put(snd("kick", 0, .5, .002, .3), n(22.4), .16); put(snd("warp2", 0, 1.6, .1, .6), n(23.8), .08); POP(n(24.3), .14)
# the real replay
WH(n(25.85)); put(snd("switch", 0, .5, .005, .1), n(26.4), .16); POP(n(28.0))
for i in range(28): TAP(n(29.3) + i * .06, .05)
POP(n(33.2)); POP(n(35.3), .16)
# information
WH(n(37.85)); POP(n(38.6), .14); put(snd("objfall", 0, .6, .003, .2), n(39.7), .16); put(snd("chime", 0, 1.0, .02, .4), n(40.0), .14); POP(n(40.0)); put(snd("cardflip", .4, .5, .003, .15), n(41.9), .16); POP(n(42.0))
# weekly questions
WH(n(43.75)); POP(n(44.4), .14)
for t0 in [n(46.48), n(47.62), n(49.04)]: POP(t0, .17)
# app + CTA
WH(n(50.05)); put(snd("swipe", 0, .9, .005, .2), n(50.6), .14)
for i in range(28): TAP(n(51.6) + i * .03, .04)
POP(n(53.4), .14)
WH(n(55.1)); put(snd("typing", 1.0, .7, .02, .08), n(55.6), .14); put(snd("send", 0, 1.0, .01, .3), n(56.3), .22)
# payoff: replay -> GOAL
P0 = n(57.4); put(snd("warp2", 0, .5, .005, .2), P0, .14); put(snd("kick", 0, .5, .002, .3), P0 + .75, .2); put(snd("popper", 0, 1.0, .002, .4), P0 + .78, .22); put(snd("slowclap", 6.0, 2.4, .1, .8), P0 + .8, .14); put(snd("chime", 0, 1.4, .02, .6), P0 + .8, .14)
finish(D, TOT)
