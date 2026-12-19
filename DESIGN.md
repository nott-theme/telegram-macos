# Design notes

These notes explain how NOTT maps onto Telegram for macOS. The colours come from the [NOTT palette](https://github.com/nott-theme/nott/blob/main/palette/palette.json) and follow its [spec](https://github.com/nott-theme/nott/blob/main/SPEC.md). `scripts/build.mjs` holds the mapping and writes both theme files from `palette.json`, a copy of the palette, so the files are never edited by hand.

The rules from the spec that shape everything below:

- Night is the ground and Base is the block on it. On Nótt that is `#000000` and `#151517`.
- A block is marked by its fill or by a line, never both.
- Core rose is the one key colour, and it is used sparingly.
- The interface uses the neutrals, Core and the status colours. The accents are for content.
- Only palette colours are used. Where a colour needs to be lighter or softer, it is a palette colour at some opacity, flattened onto what is behind it.

## Surfaces

| Surface | Nótt | Dagr | Key |
| --- | --- | --- | --- |
| Chat list, chat header, message field, settings rows, menus | Base `#151517` | Base `#FFFFFF` | `background` |
| Behind settings groups | Night `#000000` | Night `#F3F3F6` | `listBackground` |
| Chat background in bubble mode | Night `#000000` | Night `#F3F3F6` | `wallpaper` |
| Chat background in plain mode | Base `#151517` | Base `#FFFFFF` | `chatBackground` |
| Search field | Raised `#1E1E21` | Night `#F3F3F6` | `grayBackground` |
| Hover | Raised `#1E1E21` | Raised `#F9F9FA` | `grayHighlight` |
| Dividers | Line `#2B2B2F` | Line `#DFDFE3` | `border` |

The chat is the ground and the messages are blocks on it, the same way the NOTT console puts `#151517` blocks on `#000`. The chat list, the chat header and the message field are blocks as well. Telegram draws them all with one key, `background`.

Bubbles have no outline. Their border keys take the bubble's own fill.

## Messages

| Part | Nótt | Dagr |
| --- | --- | --- |
| Incoming bubble | Base `#151517` | Base `#FFFFFF` |
| Outgoing bubble | Selection `#37324E` | Selection `#E0DBFC` |
| Text in both | Foreground | Foreground |
| Time, views and read checks | Foreground 2 | Foreground 2 |
| Links | Blue | Blue, and bright blue on the outgoing bubble |
| Code | Cyan | Cyan, and bright cyan on the outgoing bubble |
| Selected text | Selection; Foreground at 16% on the outgoing bubble | the same |
| Pressed bubble | Raised; Foreground at 8% on the outgoing bubble | Night; Foreground at 8% on the outgoing bubble |

Your own messages take the night violet of Selection, the same colour that marks the active chat. Everything that is yours or that you have picked shares one colour. A grey outgoing bubble was the calmer choice, but it would sink into the NOTT wallpapers. A rose bubble would spend the key colour on half of every conversation.

Read checks take the colour of the time next to them. One check or two already says whether a message was read, so the checks do not need rose.

## Rose

Rose appears only where something needs you or acts:

- the send button and the primary buttons;
- the unread count;
- switches, checkboxes and sliders that are on;
- the play button and the played part of a voice message;
- read checks in the chat list.

The palette has two values of rose:

- **Core fill `#DF274E`** goes under white text. White on it is 4.6:1, where white on Core is only 3.7:1.
- **Core `#F43F5E`** marks things that carry no text: read checks, the selected tab, the play button and the played waveform. On Dagr's light Selection, Core drops below 3:1, so the play button and the waveform in your own messages take Core fill there.

Telegram's `accent` key does two jobs. It is a text colour on Base, for text buttons in menus and settings. It is also the fill under white, on the send button and the primary buttons.

- **Dagr** uses Core fill for `accent`. It passes both jobs: 4.6:1 as text on white and 4.6:1 under white.
- **Nótt** uses Core for `accent`. As text on Base it gives 5.0:1; Core fill would give only 3.9:1. White on Core is 3.7:1, which passes only for icons and large text. We accepted that because text in the accent colour is common and needs 4.5:1, while most white marks on the accent are icons, such as the send arrow, which need 3:1. The build lists this pair as an exception.

The unread count follows the same logic. Telegram writes it in the `background` colour, not in white. On Nótt that is Base: 5.0:1 on Core and 3.9:1 on Core fill, so the count is Core. On Dagr the count is white, so it is Core fill.

The swipe action that uses the accent is its own key, so it is Core fill with a white label in both variants.

## The active chat

Telegram fills the active chat with `accentSelect` and writes its title and preview in white or black. It picks between the two from the accent colour, not from the fill. With these accents it picks white, so the fill has to hold white text.

Both variants use the Nótt Selection `#37324E` for the active chat. White on it is 12.2:1. On Dagr this is the one place a colour comes from the other variant. The light Selection cannot hold white, and a rose row would put the key colour on the busiest part of the screen.

## Text steps

There are two steps of text and one for icons:

| Step | Nótt | Dagr | Used for |
| --- | --- | --- | --- |
| Foreground | `#ECECF0` | `#17171B` | names, messages, titles |
| Foreground 2 | `#BABAC0` | `#4F4F55` | previews, times, subtitles, footnotes |
| Comment | `#828FA1` | `#5B697B` | icons, the muted unread count, the unplayed waveform |

Muted is never used for text.

## Status

| Status | Nótt | Dagr | Keys |
| --- | --- | --- | --- |
| Danger | `#FF8A8A` | `#C0504F` | `redUI`, `redBubble_*`, delete action |
| Success | `#7DD3A8` | `#3F8F6B` | `greenUI`, `greenBubble_*`, done action |
| Warning | `#F0C36A` | `#A87F2E` | warning action |

## Service messages and dates

In bubble mode, Telegram draws service messages ("joined Telegram", pinned messages) on a pill of the chat background colour. Since the background is a flat Night, the pill disappears and only the text is left. Telegram picks that text itself: white on Nótt, black on Dagr. Dates follow the same rule. On macOS 26 and later they sit on glass in the Foreground colour.

## Names and avatars

Names in groups use the accents: red, orange, violet, emerald, cyan, blue, and bright blue for Telegram's second blue.

Avatars carry white initials. The light accents of Nótt cannot hold white, so both variants use the deep accents of Dagr. Telegram draws avatars as a gradient; NOTT gives both ends the same colour, so they are flat.

## Swipe actions

The actions behind a chat in the list use palette fills. Each label is white where white holds 4.5:1 on the fill, then Base, then Foreground.

| Action | Nótt | Dagr |
| --- | --- | --- |
| Neutral 1 | Line, white label | Comment, white label |
| Neutral 2 | Selection, white label | Foreground 2, white label |
| Destructive | Danger, Base label | Danger, white label |
| Constructive | Success, Base label | Success, Foreground label |
| Accent | Core fill, white label | Core fill, white label |
| Warning | Warning, Base label | Warning, Foreground label |
| Inactive | Raised, white label | Line, Foreground label |

## Contrast

Text needs 4.5:1 and icons need 3:1, measured on the surface Telegram draws them on. The build fails if any pair is below its minimum. This table is written by the build.

<!-- contrast:start -->
| Pair | Needs | Nótt | Dagr |
| --- | --- | --- | --- |
| Text | 4.5:1 | 15.5:1 | 17.9:1 |
| Secondary text | 4.5:1 | 9.4:1 | 8.1:1 |
| Link | 4.5:1 | 9.9:1 | 5.4:1 |
| Accent as text on Base | 4.5:1 | 5.0:1 | 4.6:1 |
| Destructive text | 4.5:1 | 8.0:1 | 4.7:1 |
| White on the accent: send button, primary buttons | 4.5:1; accepted on Nótt, passes 3:1 for icons and large text | 3.7:1 (exception) | 4.6:1 |
| Text on hover | 4.5:1 | 14.1:1 | 17.0:1 |
| Text on selected text | 4.5:1 | 10.3:1 | 13.4:1 |
| Search text | 4.5:1 | 14.1:1 | 16.1:1 |
| Search placeholder | 4.5:1 | 8.6:1 | 7.3:1 |
| Settings footnote | 4.5:1 | 10.9:1 | 7.3:1 |
| Active chat text | 4.5:1 | 12.1:1 | 12.1:1 |
| Unread count | 4.5:1 | 5.0:1 | 4.6:1 |
| Muted unread count | 4.5:1 | 5.6:1 | 5.6:1 |
| Count in the active chat | 4.5:1 | 12.1:1 | 12.1:1 |
| Plain mode: text | 4.5:1 | 15.5:1 | 17.9:1 |
| Plain mode: link | 4.5:1 | 9.9:1 | 5.4:1 |
| Plain mode: code | 4.5:1 | 12.9:1 | 4.8:1 |
| Plain mode: reply title | 4.5:1 | 9.9:1 | 5.4:1 |
| Plain mode: selected message | 4.5:1 | 10.3:1 | 13.4:1 |
| Incoming: text | 4.5:1 | 15.5:1 | 17.9:1 |
| Incoming: time | 4.5:1 | 9.4:1 | 8.1:1 |
| Incoming: link | 4.5:1 | 9.9:1 | 5.4:1 |
| Incoming: code | 4.5:1 | 12.9:1 | 4.8:1 |
| Incoming: reply title | 4.5:1 | 9.9:1 | 5.4:1 |
| Incoming: pressed | 4.5:1 | 14.1:1 | 16.1:1 |
| Incoming: selected text | 4.5:1 | 10.3:1 | 13.4:1 |
| Outgoing: text | 4.5:1 | 10.3:1 | 13.4:1 |
| Outgoing: time | 4.5:1 | 6.3:1 | 6.1:1 |
| Outgoing: link | 4.5:1 | 6.6:1 | 5.3:1 |
| Outgoing: code | 4.5:1 | 8.6:1 | 4.6:1 |
| Outgoing: reply title | 4.5:1 | 6.6:1 | 5.3:1 |
| Outgoing: pressed | 4.5:1 | 8.3:1 | 11.4:1 |
| Outgoing: selected text | 4.5:1 | 6.5:1 | 9.7:1 |
| Service text on the chat ground | 4.5:1 | 21.0:1 | 19.0:1 |
| Date | 4.5:1 | 9.4:1 | 8.1:1 |
| Name in a group: Red | 4.5:1 | 7.2:1 | 4.7:1 |
| Name in a group: Orange | 4.5:1 | 9.4:1 | 6.5:1 |
| Name in a group: Violet | 4.5:1 | 7.1:1 | 6.6:1 |
| Name in a group: Green | 4.5:1 | 11.7:1 | 5.2:1 |
| Name in a group: Cyan | 4.5:1 | 12.9:1 | 4.8:1 |
| Name in a group: LightBlue | 4.5:1 | 11.9:1 | 7.1:1 |
| Name in a group: Blue | 4.5:1 | 9.9:1 | 5.4:1 |
| Avatar initials: Red | 4.5:1 | 4.7:1 | 4.7:1 |
| Avatar initials: Orange | 4.5:1 | 6.5:1 | 6.5:1 |
| Avatar initials: Violet | 4.5:1 | 6.6:1 | 6.6:1 |
| Avatar initials: Green | 4.5:1 | 5.2:1 | 5.2:1 |
| Avatar initials: Cyan | 4.5:1 | 4.8:1 | 4.8:1 |
| Avatar initials: Blue | 4.5:1 | 5.4:1 | 5.4:1 |
| Avatar initials: Pink | 4.5:1 | 6.1:1 | 6.1:1 |
| Swipe action: neutral1 | 4.5:1 | 14.1:1 | 5.6:1 |
| Swipe action: neutral2 | 4.5:1 | 12.1:1 | 8.1:1 |
| Swipe action: destructive | 4.5:1 | 8.0:1 | 4.7:1 |
| Swipe action: constructive | 4.5:1 | 10.2:1 | 4.6:1 |
| Swipe action: accent | 4.5:1 | 4.6:1 | 4.6:1 |
| Swipe action: warning | 4.5:1 | 11.0:1 | 4.9:1 |
| Swipe action: inactive | 4.5:1 | 16.6:1 | 13.5:1 |
| Icons | 3:1 | 5.6:1 | 5.6:1 |
| Accent icons: read checks in the list, the selected tab | 3:1 | 5.0:1 | 3.7:1 |
| Played waveform | 3:1 | 5.0:1 | 3.7:1 |
| Unplayed waveform | 3:1 | 5.6:1 | 5.6:1 |
| File button glyph | 3:1 | 3.7:1 | 3.7:1 |
| Success icon | 3:1 | 10.2:1 | 3.9:1 |
| Incoming: read and status icons | 3:1 | 9.4:1 | 8.1:1 |
| Incoming: played waveform | 3:1 | 5.0:1 | 3.7:1 |
| Incoming: unplayed waveform | 3:1 | 5.6:1 | 5.6:1 |
| Incoming: file button | 3:1 | 5.0:1 | 3.7:1 |
| Outgoing: read checks | 3:1 | 6.3:1 | 6.1:1 |
| Outgoing: played waveform | 3:1 | 3.3:1 | 3.5:1 |
| Outgoing: unplayed waveform | 3:1 | 3.7:1 | 4.2:1 |
| Outgoing: file button | 3:1 | 3.3:1 | 3.5:1 |
| Focus flash | 3:1 | 9.4:1 | 8.1:1 |
| Tab bar count, white on Danger | 4.5:1; set by Telegram | 2.3:1 (exception) | 4.7:1 |
<!-- contrast:end -->

Two pairs on Nótt miss, and the build marks them as exceptions instead of failing:

- **White on the accent, 3.7:1.** The send arrow and the labels of primary buttons. See [Rose](#rose) for why Nótt keeps Core.
- **Tab bar count, 2.3:1.** Telegram always writes it in white on `redUI`. On Nótt `redUI` is Danger `#FF8A8A`, which is light. A red dark enough for white would be too dark for the error text that `redUI` also colours on Base.

## Telegram for macOS

The theme files are `NOTT Nótt.palette` and `NOTT Dagr.palette`. They were built and checked for Telegram for macOS 13.3.

- **Keys.** `scripts/keys.txt` lists every key the app reads. It comes from `importPalette` in [telegram-macos](https://github.com/TelegramMessenger/telegram-macos), release 13.3.0. The build fails if a key is missing or if the theme sets a key the app does not read.
- **Values.** Colours are written as `#rrggbb`, and a colour with opacity as `#rrggbb:0.6`.
- **Parent.** Nótt names `nightAccent` and Dagr names `day`. Telegram uses the parent only for keys a file leaves out, and these files leave none out.
- **Loading.** Telegram for macOS 13.3 cannot open a `.palette` file on its own. The way in is a new theme made from the file; the README has the steps.
- **Wallpapers.** The theme sets a flat chat background. Pictures drawn for NOTT are in [nott-theme/wallpapers](https://github.com/nott-theme/wallpapers).
