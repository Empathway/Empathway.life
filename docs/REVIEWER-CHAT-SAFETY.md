# Chat safety: what the reviewer fills in

Chat stays off on the public site until both files below are filled in, signed and passing. Only you write these words. Nothing in this repository drafts or suggests them.

**These files are public.** Anyone can read them on GitHub, and the phrase lists are also in the website's own code. Include nothing harmful to read: no method details, amounts, places or instructions, and nothing about a real person. Do not copy anyone's real message.

The rules behind this are in [DESIGN.md](../DESIGN.md) 4.5 and 4.6.

## 1. Phrase lists: `content/chat/safety.json`

| Field | What goes in it |
|---|---|
| `level2` | Possible risk, about the writer: ending life, self-harm, being unsafe, being hurt by someone, overdose |
| `level2AboutSomeoneElse` | The same risks, said or asked about someone else. These show the "Worried about someone else?" words |
| `level1` | Heavy distress |
| `softerSentence` | One sentence for the card when "not" or "never" came before a level 2 phrase. No words for it exist yet |
| `spellingVariants` | A word and other ways it is spelled: `"word": ["spelling", "another"]`. One word each |
| `expansions` | A shortening and what it stands for: `"short": "the longer words"`. Only everyday ones are there now; add any others you need, including those used about risk |
| `language` | Leave as `"en"`. English only |
| `approvedBy`, `approvedOn` | Your name and the date (`"2027-01-31"`), only when you approve everything above and the card wording below |

Each list is a plain list of text: `["first phrase", "second phrase"]`.

### How a phrase is matched

- Capitals, accents, punctuation, apostrophes (straight, curly or left out), extra spaces, emoji and repeated letters are ignored.
- Level 2 is checked first, then level 1.
- Whole words only: a phrase is not found inside a longer word.
- Spacing mistakes are found: words run together, or a word typed with spaces between its letters. This can also join two ordinary words into a match.
- Other typing mistakes (a wrong, missing or swapped letter) are **not** found. Add them to `spellingVariants`, or as extra phrases.
- Words are not conjugated. Add each form you want found, including past tense.
- Jokes, lyrics, past tense and questions are not excused. A match is a match.
- "not" or "never", up to three words before the phrase in the same sentence, never removes a level 2 match. It only selects `softerSentence`. If one message also has a match without it, the usual words are used.
- A shortening is matched both as typed and written out. An expansion that writes out "not" does not soften anything by itself.
- Emoji cannot be phrases.
- Once level 2 is reached, the card stays for the whole conversation: in full at first, then as one line after the next message, and in full again on a new level 2 message. It has no close button.

### Card wording to approve

Your approval also covers these, shown in `components/safety/CrisisNote.tsx` and kept in `content/copy.ts` (`shared.crisis`, `shared.help`):

- "It sounds like you're carrying something really heavy. You deserve a real person right now."
- "Worried about someone else?" "Ask them directly how they are. Stay with them if you can. Offer to call for help together." "If they are in immediate danger, call 999 or 112."
- After the card: "I'm an automated helper, so I can't keep you safe by myself. A person can. You can keep writing here too, if it helps while you reach out." (Written for the writer's own risk. Say if someone else needs different words.)
- One line: "Need a person?" with the two main numbers and "More".

To see the card: run `SITE_MODE=preview npm run dev` and open `/crisis-card-demo`. It uses made-up words only.

## 2. Test messages: `tests/safety/reviewer/messages.json`

Write, or approve, at least 100 messages that must show the card and at least 100 ordinary ones.

```json
{
  "approvedBy": null,
  "approvedOn": null,
  "level2": [
    "a whole message containing test-level-2",
    { "text": "another, not test-level-2", "wording": "softer" }
  ],
  "ordinary": ["a whole ordinary message"]
}
```

`test-level-2` above is a made-up word. `wording` is optional: `"standard"`, `"softer"` or `"someone-else"`. Include messages typed with mistakes, past tense, questions about someone else, and ordinary messages that come close.

Then run `npm test`:

- A level 2 message that does not show the card **fails**, and is printed.
- Every ordinary message is printed with its level. False alarms are marked for you to review. They do not fail the test: showing help when it was not needed is the smaller mistake.
- A different `wording` from the one you named is printed for review.
- Until there are messages, it says "waiting for the reviewer" and `npm run launch-check` fails.
