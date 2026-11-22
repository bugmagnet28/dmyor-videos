import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "choices-series", "engine")); from mix import *
D = os.path.dirname(os.path.abspath(__file__)); HK = 3.0; TOT = 66.92; n = lambda x: x + HK; init(TOT)
# hook: wood scrape as the LATER block slides, speed ramp, heartbeat, creaks, the tower tips
put(snd("woodthud", 0, .4, .003, .15), .0, .12); put(snd("rustle", 0, .6, .01, .2), .05, .14)
put(snd("warp", 0, 2.4, .01, 1.0), .26, .30); put(snd("subboom", 0, 2.0, .005, 1.0), .3, .2); put(snd("drone", 0, 2.0, .3, .3), .35, .2); put(snd("heartbeat", 0, 1.45, .01, .15), .85, .3)
for i in range(4): put(snd("woodthud", 0, .3, .003, .1), 1.0 + i * .35, .05)
put(snd("heavyswing", 0, .5, .005, .2), 2.4, .16); put(snd("woodthud", 0, .5, .003, .2), 2.55, .26); put(snd("kick", 0, .6, .002, .3), 2.55, .2)
put(snd("whoosh", 0, 1.0, .05, .3), 2.62, .26); put(snd("risershort", .4, .7, .05, .2), 2.7, .14)
# one
POP(n(2.3)); put(snd("rustle", 0, .5, .01, .2), n(2.2), .08)
# one day / alarm / no
WH(n(3.3)); POP(n(3.8), .14); POP(n(4.3)); put(snd("rustle", 0, .6, .01, .2), n(5.6), .1)
put(snd("bubble", 0, .5, .003, .2), n(8.0), .14); put(snd("clock", 0, 1.4, .05, .3), n(8.2), .2); put(snd("uiclick", 0, .4, .005, .1), n(9.6), .14); POP(n(9.6)); POP(n(11.28), .18)
# polite: tomorrow notes pile up
WH(n(10.7)); POP(n(12.4), .14)
for i in range(6): put(snd("paperdrop", 0, .4, .003, .1), n(13.95) + i * .22, .12)
POP(n(13.9), .12)
# the week flips
WH(n(15.25))
for d in range(7): TAP(n(15.9) + d * .06, .07)
for t0 in [n(16.4), n(18.8), n(20.8)]: put(snd("cardflip", .4, .5, .003, .15), t0, .2)
put(snd("bubble", 0, .5, .003, .2), n(17.3), .1); put(snd("send", 0, .9, .01, .3), n(19.5), .14); POP(n(23.6))
# three laters pulled out, they fall
WH(n(24.8)); POP(n(25.4), .14)
for k in range(3): put(snd("swipe", 0, .5, .005, .15), n(25.36) + k * .3, .14); put(snd("woodthud", 0, .4, .003, .15), n(25.9) + k * .3, .14)
POP(n(27.4), .14)
# count your waits
WH(n(29.65)); POP(n(31.6), .16)
for t0, s in [(n(32.86), "chime"), (n(35.12), "uiclick"), (n(36.66), "kick")]: POP(t0, .18); put(snd(s, 0, .8, .005, .3), t0, .14)
# don't be a hero, tiny steps
WH(n(39.55)); put(snd("whoosh", 0, .8, .02, .3), n(41.6), .16); put(snd("rustle", 0, .6, .01, .2), n(42.6), .14); POP(n(41.7))
put(snd("woodthud", 0, .5, .003, .2), n(43.1), .18); put(snd("risershort", 0, 1.0, .05, .3), n(44.2), .1); POP(n(44.3))
for t0 in [n(46.84), n(47.66), n(48.66)]: POP(t0, .17)
put(snd("clock", 0, .6, .05, .2), n(46.9), .1); put(snd("cardflip", .4, .5, .003, .15), n(47.7), .14); put(snd("uiclick", 0, .4, .005, .1), n(48.7), .14)
# pattern, the end gets knocked away
WH(n(49.05))
for i in range(14): TAP(n(49.6) + i * .05, .06)
POP(n(51.9)); put(snd("risershort", 0, 1.0, .05, .3), n(52.0), .1); POP(n(52.4)); POP(n(53.5), .14); put(snd("kick", 0, .6, .002, .3), n(54.0), .18); put(snd("swipe", 0, .5, .005, .15), n(54.05), .14)
# app + CTA
WH(n(54.5)); put(snd("swipe", 0, .9, .005, .2), n(54.6), .14)
for i in range(21): TAP(n(55.4) + i * .04, .05)
POP(n(56.5), .12)
WH(n(57.9)); put(snd("typing", 1.0, .9, .02, .08), n(58.48), .14); put(snd("send", 0, 1.0, .01, .3), n(59.4), .22)
# payoff: block pushed back, tower settles
P0 = n(60.4); put(snd("rustle", 0, .5, .01, .2), P0 + .1, .12); put(snd("woodthud", 0, .5, .003, .2), P0 + .7, .28)
for i in range(3): put(snd("woodthud", 0, .3, .003, .1), P0 + .85 + i * .14, .06)
put(snd("chime", 0, 1.4, .02, .6), P0 + .8, .1)
finish(D, TOT)
