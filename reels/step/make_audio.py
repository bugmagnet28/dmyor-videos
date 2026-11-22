import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 65.84; n = lambda x: x + HK; init(TOT)
# hook: running steps, the leap, speed ramp, mid-air heartbeat, wall rushing in
for k in range(3): STEP(.0 + k * .14, .22)
put(snd("heavyswing", 0, .6, .005, .2), .3, .22); put(snd("warp", 0, 2.2, .01, 1.0), .32, .3); put(snd("subboom", 0, 2.0, .005, 1.0), .36, .2); put(snd("drone", 0, 1.8, .3, .3), .4, .2); put(snd("heartbeat", 0, 1.45, .01, .15), .85, .3)
put(snd("wind", 0, 1.8, .3, .4), .7, .12); put(snd("risershort", 0, 1.0, .05, .3), 1.6, .12)
put(snd("whoosh", 0, 1.0, .05, .3), 2.55, .26); put(snd("risershort", .4, .6, .05, .2), 2.65, .14)
# not too big
put(snd("kick", 0, .5, .002, .3), n(2.5), .16); POP(n(.3)); POP(n(2.6))
# lower it, the dream is fine
WH(n(3.35)); POP(n(4.5), .14); put(snd("warp2", 0, .8, .05, .3), n(6.4), .12); POP(n(7.7)); POP(n(8.7), .12); POP(n(8.8)); put(snd("risershort", 0, 1.0, .05, .3), n(10.1), .12); POP(n(10.3), .16); put(snd("kick", 0, .5, .002, .3), n(11.6), .14); POP(n(11.8))
# book: open, the note, by dinner (sarcasm), open/stare/close every day
WH(n(13.05)); put(snd("woodthud", 0, .3, .003, .1), n(14.6), .1); put(snd("paperdrop", 0, .4, .003, .1), n(16.4), .14); POP(n(18.5), .16); put(snd("uiclick", 0, .4, .005, .1), n(18.6), .1)
for i in range(4): put(snd("woodthud", 0, .3, .003, .1), n(20.9) + i * 1.2 + 1.0, .14)
POP(n(21.2)); put(snd("cardflip", .4, .4, .003, .1), n(23.9), .14); POP(n(23.9), .14)
# break it down
WH(n(24.95)); POP(n(25.6), .16); put(snd("rip", 0, .8, .003, .2), n(26.4), .16); POP(n(27.4)); put(snd("cardflip", .4, .5, .003, .15), n(28.95), .16); POP(n(29.4)); put(snd("paperdrop", 0, .4, .003, .1), n(31.0), .16); POP(n(31.4), .18)
put(snd("swipe", 0, .6, .005, .2), n(32.6), .14); put(snd("chime", 0, 1.2, .02, .5), n(33.4), .14); put(snd("shimmer", 0, .8, .05, .3), n(35.5), .1); POP(n(36.0))
# the rule: chop chop chop
WH(n(36.75)); put(snd("stamp", .4, .8, .003, .3), n(38.2), .2); POP(n(39.0)); POP(n(41.0), .14)
for i, t0 in enumerate([n(42.0), n(42.35), n(42.7)]): put(snd("kick", 0, .4, .002, .2), t0, .16); put(snd("woodthud", 0, .3, .003, .1), t0, .16)
POP(n(42.0), .14)
# tuesday stairs
WH(n(42.55)); POP(n(43.5), .14)
for i in range(14): put(snd("woodthud", 0, .25, .003, .08), n(45.8) + i * .12, .08)
POP(n(46.3), .16); put(snd("rustle", 0, .5, .01, .2), n(48.6), .08); put(snd("cardflip", .4, .5, .003, .15), n(49.2), .14)
# app + CTA
WH(n(49.85)); put(snd("swipe", 0, .9, .005, .2), n(50.6), .14); put(snd("typing", 1.0, .6, .02, .08), n(53.3), .12); put(snd("shimmer", 0, 1.2, .1, .4), n(54.8), .12)
for i in range(3): put(snd("swipe", 0, .4, .005, .15), n(55.5) + i * .4, .08); POP(n(55.55) + i * .4, .12)
WH(n(57.65)); put(snd("typing", 1.0, .5, .02, .08), n(58.2), .14); put(snd("send", 0, 1.0, .01, .3), n(58.7), .22)
# payoff: up the stairs to the top
P0 = n(59.5)
for k in range(10): STEP(P0 + .2 + k * .24, .18)
put(snd("chime", 0, 1.4, .02, .6), P0 + 2.4, .16)
finish(D, TOT)
