/**
 * The words of About, Privacy, Terms and Accessibility: the quoted blocks of
 * docs/CONTENT.md sections 7 to 10, copied by script, brackets and all
 * (tests/unit/policies.test.ts compares them). Change CONTENT.md first.
 */
const about = `# About Empathway

Empathway is a quiet place online to write things down, take a breath, or find support. It's free, and you don't need an account.

## Who we are
[Real names or "We're a small team in …". What brought you together, in two honest sentences.]

## What it isn't
It isn't therapy, medical advice or an emergency service. If you need a person now, get help now.

## How "Talk it through" works
[Use section 3.4.]

## Who checked it
The replies and exercises were reviewed by [name, qualification, date]. [Delete this whole section until it is true.]

## How it's paid for
[For example: "We pay for it ourselves." Must be true.]

## Talk to us
[Email]. We're not able to give support by email. For that, please use Get help now.`

const privacy = `# Privacy
Last updated: [date]

**In short:** we don't receive what you write here. We don't use tracking or adverts. The only details we keep are the ones you give us on the waitlist.

## Who is responsible
[Full legal name of the person or organisation], [country]. Contact: [email].

## What stays with you
- **Talk it through:** stays in the page and is gone when you close it.
- **How you feel, and exercise answers:** the same.
- **Write:** the same, unless you choose Keep on this device. Then it stays in your browser until you delete it.
- **Settings** such as Reduce movement: kept in your browser if you change them.

None of this is sent to us.

## What we keep
If you join the sessions waitlist, we keep your email, your name if you give it, how you heard about us if you say, and when you agreed. We use it once, to tell you sessions are open. We do this because you agreed, and you can change your mind at any time.

We delete it 3 months after sessions open, or 12 months after you joined, whichever comes first.

## Who helps us run the site
[Hosting company] delivers the pages. [Database company] stores the waitlist in [region]. They see technical details such as your IP address, to deliver the site and keep it safe. [How long each keeps them. How data is protected if it leaves the EEA.]

When you call, text or open a helpline, its own privacy policy applies.

## Your rights
You can ask for a copy of your details, or ask us to correct or delete them, limit how we use them, or give them to you in a form you can take elsewhere. Email [address]. We answer within one month. You can also complain to the [Data Protection Commission](https://www.dataprotection.ie).

## Young people
The waitlist is for people aged [18] or over. Anyone can use Reset and Get help now.

## Changes
If this changes, we'll update this page and its date.`

const terms = `# Terms
Last updated: [date]

**What this is.** Empathway is run by [legal name]. It offers general support tools. It isn't medical care, therapy or an emergency service, and using it doesn't make you a patient or client.

**If you're in danger,** call 999 or 112 in Ireland, or your local emergency number.

**Using it.** Please don't try to break it, copy it to mislead people, or use the waitlist with someone else's details.

**Our work.** The words, drawings and design belong to Empathway or the people credited. Please ask before reusing them.

**Other sites.** We link to helplines and booking pages we don't control.

**If things go wrong.** We try to keep the site correct and working, but can't promise it always will be. Nothing here removes rights you have by law, or limits responsibility where the law doesn't allow it.

**Law.** [Irish law] applies. You keep any protection your own country's law gives you.`

const accessibility = `# Accessibility
Last updated: [date]

We want everyone to be able to use Empathway, including when tired or upset. We aim for WCAG 2.2 level AA.

We tested it with [only what was really tested] on [date].

You can reduce movement in the footer or in your device settings. You can make text bigger without losing anything.

**Known problems:** [list, or "None that we know of"].

If something doesn't work for you, tell us at [email].`

export const policyText = { about, privacy, terms, accessibility } as const
