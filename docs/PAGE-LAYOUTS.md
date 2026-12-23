# Layouts for every page

Where everything goes, at what size, on computers and phones. Use it with:

- [prototype/home.html](../prototype/home.html): how Home looks
- [prototype/pages.html](../prototype/pages.html): how every other page looks. Make the window narrow for phone layouts
- [DESIGN.md](../DESIGN.md): how things behave, and why
- [CONTENT.md](CONTENT.md): the exact words

If a mockup and DESIGN.md disagree, DESIGN.md wins. The mockups are pictures of the layout: their buttons do nothing, and their code is not meant to be copied into the site as it is.

**How to read this:** `[ Button ]` is a main button, `( Button )` a secondary one, `Text →` a link. Sizes are in px. "Computer" means 1440 wide and "phone" means 375 wide. Between them, columns narrow until 900, where the phone layout starts.

---

## 1. Shared frame

### Header

```
COMPUTER  (content 1180 wide, 18 above and below)
+--------------------------------------------------------------------------+
| (mark 54) EMPATHWAY          |Talk|Reset|Workshops|Sessions| (Get help now)|
+--------------------------------------------------------------------------+

PHONE  (16 at the sides, 12 above and below)
+--------------------------------------+
| (mark 44)     (Get help now) ( Menu )|
+--------------------------------------+
```

| Part | Computer | Phone |
|---|---|---|
| Height | about 82 | about 68 |
| Tabs | 16 px text, 600, padding 10 × 16, 6 apart, top corners rounded 6 | In the menu |
| Current tab | 3 px ink line at the bottom, `aria-current="page"` | Same line in the menu |
| `Get help now` | 1.5 px ink border, at least 44 tall, 24 after the last tab | Same, always visible |
| `Menu` | Hidden | 1.5 px soft border, at least 44 tall |

At 320 px wide, both buttons must still fit on one line. Reduce the side padding inside them to 12 before shrinking text.

### Phone menu

```
+--------------------------------------+
| Menu                        ( Close )|
| Home                                 |  each row 56 tall, Gambetta 24
| Talk                                 |  dashed line between rows
| Reset                                |
| Workshops                            |
| Sessions                             |
| (          Get help now             )|  full width
+--------------------------------------+
```

Covers the top of the page, full width, up to 375. Page behind is dimmed with `--desk` at 70%. Grows from the `Menu` button in 200 ms.

### Footer

```
COMPUTER
~~~~~~~~~~~~~ torn top edge ~~~~~~~~~~~~~
+-------------------------------+     [sticky note, tilted 5°]
| If you're in danger...        |
| Samaritans · Text · more help |     640 wide panel, 2 px border
+-------------------------------+
                                          56 gap
(mark 70)      Talk  Reset  Workshops  Sessions  About
Privacy  Terms  Accessibility  ( Reduce movement: off )
Empathway is a support space, not a replacement for professional care.
```

100 above, 56 below. On phones: one column in the same order, links in two columns, each 44 tall, no sticky note.

---

## 2. Home

### Scroll story, sheet 1

```
COMPUTER 1440 × 900
      [label: you are not alone]              [stamp 112]
   (gel note)  +--tape------------------tape--+
 [polaroid 230]| handwriting        (mark 116)|  [polaroid 210]
   tilted -7°  | H1, 58 px, four lines        |    tilted 6°
               |                              |
    (leaf)     | Lead text, 42 characters     |   (postmark 110)
               | [ Talk it through ] Just breathe → |
 [sticky 190]  +----------torn edge-----------+  (gel) [ticket 250]
                 scroll to turn the page                        o progress
                            v                                   o dots
```

| Part | Computer | Phone |
|---|---|---|
| Sheet | 600 wide, padding 52, 60 below | 88% of the width, padding 26, 40 above |
| Sheet centre | 50% across, 50% down | Same |
| Handwriting | 32 px | 27 px |
| H1 | 58 px | 37 px |
| Buttons | Side by side, 28 between | Stacked, main first, 16 between |
| Pieces | Positions as in the prototype | At most 4: one label above, one polaroid and one sticky half off the sides, one ticket at the bottom |
| Clear space | 24 around all text and links | 16 |

**Phone fix.** Keep pieces out of the middle 88% of the width, from 24 above the sheet to 24 below it. They may only show above, below, or as slivers of up to 20 px at the sides. The scroll hint sits 16 above the bottom of the screen and nothing else may enter the lowest 72 px.

Sheets 2 and 3 use the same frame. Sheet 2 has 84 of left padding for the margin line.

### Mood check

```
COMPUTER                                          PHONE
+-tape---------------------------(heart)-+        +--------------------+
|o  pick one →                           |        |o pick one →        |
|o  H2 How are you feeling right now?    |        |o H2, 30 px         |
|o  There's no right answer...           |        |o text              |
|o  [anxious] [tired] [overwhelmed]      |        |o [anxious] [tired] |
|o  [lonely] [numb] [sad] [restless]     |        |o [overwhelmed]     |
|o  [actually okay] [hopeful]            |[photo] |o ...               |
|o  +-- sticky, max 520 ---------------+ |        |o +---------------+ |
|o  | Answer in body font.  Link →     | |        |o | Answer. Link →| |
|o  +----------------------------------+ |        |o +---------------+ |
+----------------------------------------+        +--------------------+
```

860 wide, padding 56, 104 at the left for the holes. Phone: 24, with 64 at the left. Keep 160 of space ready for the answer, so the page does not jump. Slips are 48 tall, 16 apart, 18 between rows.

### Four rooms

```
COMPUTER (area 1180 × 900)                     PHONE (one column, 48 apart)
[What's in here]                               [What's in here]
+--letter--------+        +--index card-+      1. Talk it through
| Talk it        |        | Workshops   |      2. Reset
| through        |        +-------------+      3. Workshops
+--kraft env.----+   *                         4. Sessions
          [one step at a time]
 (--ticket-------|--)     +--grid paper-+
 ( Sessions      |  )     | Reset       |
 (---------------|--)     +-------------+
```

Exact positions are in DESIGN.md section 12.1. On phones Reset moves to second place, because it helps right away. Keep the HTML in this phone order. Place the cards on computers with CSS.

---

## 3. Help

```
COMPUTER (640 column)                          PHONE
H1 If you need help now                        H1, two lines
+==============================+               +==================+
| In immediate danger, call... |               | In immediate...  |
| [ Call 999 ] ( Call 112 )    |               | [ Call 999 ]     |
+==============================+               | ( Call 112 )     |
H2 Talk to a person, day or night              +==================+
+------------------------------+               H2
| Samaritans     [Call 116 123]|               +------------------+
| One sentence.                |               | Samaritans       |
| 24 hours · Free · Checked... |               | One sentence.    |
+------------------------------+               | [ Call 116 123 ] | full width
| Text About It  [Text HELLO..]|               | 24 hours · Free  |
| Pieta          [Call 1800...]|               +------------------+
H2 Not in Ireland?                             ...
H2 Don't know what to say?
H2 Worried about someone else?
Breathe with me while I decide →
```

- The emergency box and first helpline must fit on a 375 × 667 phone without scrolling.
- This page is the one exception to "one main button". Every helpline gets a main button, because each is the right choice for someone.
- Cards: padding 24, 16 apart, button at least 200 wide. No tilt, tape, texture or shadow movement.

---

## 4. Talk (`/chat`)

```
COMPUTER (sheet 592 wide in a 640 column)      PHONE
+-----------tape---------------+               +--------------------+
| H1 Talk it through           |               | H1                 |
| I'm an automated helper...   |               | I'm an automated...|
|                              |               |                    |
| Hi. You can write anything...|               | Hi. You can...     |
|          +-----------------+ |               |     +------------+ |
|          | visitor's words | |               |     | words      | |
|          +-----------------+ |               |     +------------+ |
| Reply on the lined paper     |               | Reply              |
| [slip] [slip] [slip]         |               | [slip] [slip]      |
|------------------------------|               |--------------------|
| What's on your mind?         |               | What's on your mind|
| [ 2 to 6 lines     ] [ Send ]|               | [ 1–6 lines ][Send]|
| This stays on your device... |               +----- keyboard -----+
| Save as text   Clear         |
+------------------------------+
```

| Part | Detail |
|---|---|
| Sheet | At least 640 tall, or the full height below the header on phones, with no side margins there |
| Messages | 24 apart. Two in a row from the same side: 8 apart |
| Visitor's words | Up to 80% wide, right, padding 14 × 20, `--paper-2` |
| Replies | Up to 90% wide, left, no box |
| Lowest part | Fixed at the bottom of the screen, `--paper` background, 1.5 px line above. Include `env(safe-area-inset-bottom)` |
| Keyboard open | Header stays. Slips scroll away with the messages. The box must stay above the keyboard: use `100dvh` and test on a real iPhone |
| `Save` and `Clear` | On phones, above the first message at the right, as small links |

**Crisis card:** between the last message and the message box, full width of the sheet, 2 px ink border, padding 24. Buttons side by side, or stacked on phones. `Send` becomes secondary while it is showing, so help stands out. On phones the full card may take up to 45% of the screen. After the next message it shrinks to one line:

```
| Need a person? 116 123 · Text HELLO to 50808 · More |
```

---

## 5. Reset

### Chooser

```
H1 What would help right now?
Pick one. You can stop at any time.            40 gap
------------------------------------------
Breathe                          1–5 min       rows 96 tall, whole row is the link
Follow a circle, slowly.
------------------------------------------
Ground / Timer / Body scan / Write
```

Same on phones. Below 360 px, the time moves under the sentence.

### Breathe: before, during, after

```
BEFORE                       DURING                       AFTER
H1 Breathe                   Breathe · Gentle · 2 min     That's it. You did that.
Follow the circle.           .-----------.
                            /   .-----.   \               How was that?
Pattern                     |  (  In    )  |  320         ( A bit better )
(o) Gentle  4 · 4 · 6       |  (   3    )  |  circle      ( The same )
( ) No holding  4 · 6        \   '-----'   /              ( Worse )
( ) Box  4 · 4 · 4 · 4        '-----------'
( ) 4-7-8                    Go at your own pace...       Again →
Length  1 [2] 3 5 min        [ Pause ] ( Stop )           Something else →
[ Start ]                    No holding  Sound is off
```

- The outer ring stays still at full size. The filled circle grows from 55% to 100%.
- Word 36 px, count 18 px, exactly in the middle, never moving.
- The circle is 320 on computers and 72% of the width on phones. All controls fit on a 375 × 667 screen.
- In the mockup the word does not follow the circle. In the real tool it must.
- Reduced motion: the circle stays at full size and only the word and count change.

### Ground

```
Ground · 2 of 5
4                      112 px number, decoration only
things you can feel    H1
Your feet on the floor counts.
( ) ( ) ( ) ( )        44 px circles, 12 apart
[ Next ]  Back  Can't use this one? Swap it  Stop
```

Left-aligned. The number, text and buttons stay in the same place on each card.

### Timer

Same column as Breathe. Ring 320 with a 3 px line, time 60 px inside. Before starting: slider with its value above it, four quick choices (5, 10, 15, 25), then `Start`.

### Body scan

One passage at a time, set like a heading (32 to 44 px, line height 1.3), 64 above and below. A 2 px progress line at the top. Buttons stay in one place, 64 below the longest passage, so people can press `Next` without looking.

### Write

Label, three starter slips, then a text box: 12 lines on computers, half of the screen height on phones. "Not saved" message directly under it. Then `Keep on this device`, `Save as a text file`, `Clear…`. Pressing a starter adds its words at the cursor and never replaces text.

---

## 6. Workshops

```
COMPUTER (1180)                                        PHONE
H1 Workshops                                           H1
Small groups, simple topics...                         text
|All|Sleep|Stress|Starting again|                      |All|Sleep|Stress|...  wraps
+==== cork, 10 px kraft frame, padding 48 =========+   +== cork, padding 20 ==+
| +--open card, 2 columns--+   +--card--+          |   | +--card------------+ |
| | Title              pin |   | Title  |          |   | +------------------+ |
| | Date, length, place    |   | Date   |          |   | +--card, open------+ |
| | What, expect, who      |   | Line   |          |   | | everything       | |
| | [ Book on … ] ( Close )|   | Details|          |   | +------------------+ |
| +------------------------+   +--------+          |   +----------------------+
+==================================================+
```

- Cards: three columns, 32 between, 40 between rows. Closed cards are at least 260 tall. Title at the top, rose line 60 down, tilt up to 1.6°.
- The open card takes two columns and stays where it was. If it is in the third column, it moves to the start of the next row. Focus goes to its title. `Close` returns focus to `See details`.
- Stamp: bottom right, tilted −8°, 2 px rose border. "New", "Full" or "Cancelled". Repeat the word in the text for screen readers.
- Empty board: one card, up to 480 wide, in the middle.
- Square brackets in the mockup are missing facts, not text to publish.

---

## 7. Sessions

```
COMPUTER (820)                                         PHONE
H1 Talking to a real person is coming.                 H1
We're not ready yet...                                 text
+==============================================+       +====================+
| This is a waitlist... Get help now           |       | This is a waitlist |
+==============================================+       +====================+
 (------------------------------------|-------)        +--------------------+
 (  What should we call you? (optional)|       )        | fields, full width |
 (  [                                ]| ADMIT  )        | [ Join the waitlist]|
 (  Email                             |  ONE   )        |- - - - - - - - - - |
 (  [                                ]|        )        |     ADMIT ONE      |
 (  [ ] I'm 18 or over.               |        )        +--------------------+
 (  [ ] Keep my email so...           |        )
 (  [ Join the waitlist ]             |        )
 (------------------------------------|-------)
 o- - - - - -o- - - - - -o- - - - - -o                 o Waitlist, now
 Waitlist    Finding     A small     Open to           | Finding the right people
 now         people      trial       everyone          | ...
```

- Ticket: kraft, stub 120 wide, notches 14. Form padding 40, or 28 × 20 on phones. Fields 52 tall, 16 apart.
- Error text on kraft is `#F6C4BC`, because the usual error colour is weaker there. The field border uses `--error`, and an icon sits before the words.
- **Success:** the stub drops 40 px and fades over 500 ms, and the form is replaced by "You're on the list." on an ordinary sheet up to 640 wide, in the same place. With reduced motion it just changes.

---

## 8. About, policies, lost page, server error

- **About, Privacy, Terms, Accessibility:** 640 column, no sheet, no decoration. H1, date, then H2 sections with 40 above and 8 below. Tables become stacked lists on phones.
- **Lost page:** one torn sheet, 64 from the header, with a main button and two links.
- **Server error and offline:** same layout as the lost page, without fonts or pictures from elsewhere. It includes the helpline numbers as plain text.

---

## 9. Pictures needed

| Where | Subject | Shape and size | Alt text |
|---|---|---|---|
| Home, "the sky held on" | Evening sky over a hill | Square, 460 | Empty, decoration |
| Home, "slow waves" and "still here" | Calm sea, two different photos | Square, 420 | Empty |
| Home, "tea first" | Cup of tea from above | Square, 400 | Empty |
| Home, "the window i open first" | A real window, daylight | Square, 440 | Empty |
| Home, "notice one thing" (twice) | A field or a small plant | Square, 420 | Empty |
| Home, "a good memory" (hand) | Something warm and ordinary, without faces | Square, 320 | Empty |
| About | The team, or their hands at work | 3:2, 1280 | Says who and what |
| Sharing picture | Mark on dark page with one strip of tape | 1200 × 630 | "Empathway" |

---

## 10. Checks for each layout

- [ ] Beside its mockup, at 1440 and 375, the order, sizes and spacing match this file.
- [ ] Also works at 320, 768, 1024 and 1920 wide, and 600 tall.
- [ ] `Get help now` is visible, and nothing covers it.
- [ ] One main button in view, except on Help.
- [ ] Nothing covers text at any scroll position.
- [ ] No page jumps when fonts, answers or errors appear.
