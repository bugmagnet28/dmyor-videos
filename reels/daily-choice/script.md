# your choices decide your reality

hook pattern: Direct statement into a thought experiment
target: ~53s (152 words)
voice: ElevenLabs, **v3 model required** (see settings below)
engine: `idea-film` fits this one exactly (calm narrator, choices/reality, canvas diagrams)

> The essence: **your choices decide the reality you end up in, and dmyor is how you
> manage those choices.** Everything in the script serves that one line.
>
> Say **"deemyor"**, put **dmyor.com** on screen.
>
> Tone: calm and certain. This is a thought experiment told by someone who has already
> thought it through, not a pep talk. The only lift is the final line, and it is quiet.

---

## VO script, tagged for ElevenLabs v3

```
[thoughtful] The life you are living right now was decided by choices.

Most of them small. Most of them made without noticing.

[matter-of-fact] That is not a warning, it is just how it works. Every day you either
make a choice... or the day makes one for you.

[curious] So here is the thought. If your choices build the reality you end up in...
what happens if you actually manage them?

[confident] That is what deemyor does.

You give it the thing you want. Every morning it gives you three choices that move it
forward, pulled from your own plan. You pick one. Ten seconds.

[warm] Sixty days later, you are not looking at a wish. You are looking at sixty
decisions you actually made.

[sincere] It cannot promise you the outcome. Nothing can.

[quiet] But the reality you get is built out of these... so you may as well be the one
choosing them.

[warm] Deemyor dot com. Make today's choice.
```

---

## Clean version (no tags)

For Multilingual v2 or Flash, which read brackets aloud.

```
The life you are living right now was decided by choices.

Most of them small. Most of them made without noticing.

That is not a warning, it is just how it works. Every day you either make a choice...
or the day makes one for you.

So here is the thought. If your choices build the reality you end up in... what happens
if you actually manage them?

That is what deemyor does.

You give it the thing you want. Every morning it gives you three choices that move it
forward, pulled from your own plan. You pick one. Ten seconds.

Sixty days later, you are not looking at a wish. You are looking at sixty decisions you
actually made.

It cannot promise you the outcome. Nothing can.

But the reality you get is built out of these... so you may as well be the one choosing
them.

Deemyor dot com. Make today's choice.
```

---

## Why each beat is there

| beat | job |
|---|---|
| "was decided by choices" | states the thesis as a fact about the past, which cannot be argued with |
| "most of them made without noticing" | the problem, without blaming anyone |
| "or the day makes one for you" | the sharpest line. Not choosing is still a choice being made |
| "what happens if you actually manage them?" | the hinge. Turns the thesis into a product question |
| "three choices... you pick one... ten seconds" | the product, concrete and small |
| "sixty decisions you actually made" | the payoff, and quietly the old archive idea: the record is a byproduct |
| "it cannot promise you the outcome" | the concession that makes the last line credible |
| "you may as well be the one choosing them" | the land. The full essence in one sentence |

**Sendable line:** "Every day you either make a choice, or the day makes one for you."

**The honest claim is intact.** The script never says dmyor gets you the outcome. It says
reality is assembled from these choices, so you might as well make them deliberately.
That is true, it is the whole pitch, and it costs nothing to admit the limit.

**"Sixty decisions you actually made" does double duty.** It is the emotional payoff and
it is the dated archive, now arriving as a consequence of the loop instead of being the
thing you have to explain up front.

---

## ElevenLabs settings

| Setting | Use | Why |
|---|---|---|
| **Model** | **Eleven v3** | Audio tags only work here. v2 and Flash speak the brackets or drop them. |
| **Stability** | **Natural** | Creative over-acts a script this plain. Robust mostly ignores tags. |
| Similarity | 75 to 85 | |
| Speed | 0.95 to 1.0 | The ellipses carry the pauses already. |

Eight tags in 152 words, deliberately sparse. ElevenLabs degrades when tags get dense,
and this should sound like someone thinking out loud, not performing.

| Tag | On | Doing |
|---|---|---|
| `[thoughtful]` | opener | an observation, not a slogan |
| `[matter-of-fact]` | "not a warning" | defuses the guilt reading |
| `[curious]` | "here is the thought" | the hinge should sound genuinely open |
| `[confident]` | "that is what deemyor does" | the turn into the product |
| `[warm]` | "sixty days later" | the payoff is kind, not triumphant |
| `[sincere]` | "cannot promise" | the concession must sound meant |
| `[quiet]` | "the reality you get" | under-play the biggest line |

**Four ellipses, each before a turn.** They are load-bearing. If you need a longer gap,
`<break time="0.7s" />` works, but ellipses sound more human.

---

## Beat map (for the build)

| line | scene intent |
|---|---|
| the life you are living was decided by choices | a path already travelled, behind the viewer, nodes visible along it |
| most of them small | the nodes are tiny, barely marked |
| made without noticing | most nodes are grey: passed through, never chosen |
| or the day makes one for you | a node resolves on its own and the path bends, no input |
| if your choices build the reality you end up in | the path ahead opens into many ends |
| what happens if you manage them? | one node ahead lights, waiting |
| that is what deemyor does | three options branch from that node |
| pulled from your own plan | a goal sits above, each option traced back to it |
| you pick one, ten seconds | one lights, two fade, the path advances one step |
| sixty days later | sixty nodes behind, every one of them taken |
| not a wish, sixty decisions | the goal card from the start, now sitting on a built path |
| it cannot promise you the outcome | the far end stays deliberately unresolved |
| the reality you get is built out of these | the whole path, lit, destination still unnamed |
| dmyor.com | brand card |

**The visual argument:** one path, made of days. Grey node is a day that happened to you.
Lit node is a day you chose. The reel is the difference between those two paths, and the
destination is never named, because the script never promises one.
