# Wisely: design system (existing look, written down)

The current Wisely look, recorded so fixes keep it. Playful and personal: an off-white canvas, white cards with a 1px black outline and 16px radius, one loud orange budget card, a soft purple primary action, coral links, chunky black headings with a mono for labels and money.

## Color
| Token | Value | Use |
|---|---|---|
| `--canvas` | `#F6F6F6` | page background |
| `--surface` | `#FFFFFF` | cards, dialogs, inputs |
| `--ink` | `#000000` | text, card outlines |
| `--ink-muted` | `rgb(0 0 0 / 0.65)` | secondary text (6:1 on white) |
| `--budget` | `#FC9753` | the budget card only |
| `--primary` | `#B19CD9` | primary action (black text on it) |
| `--link` | `#B93A22` | links and quiet text buttons (was `#F36D56`, 2.9:1; darkened to pass 4.5:1) |
| `--danger` | `#B91C1C` | errors, destructive actions |
| `--field-border` | `#64748B` | input borders (3:1 on white) |
| priority High | `#FF8A8A` | pill background, black text |
| priority Moderately high | `#FFC2C2` | pill background, black text |
| priority Medium | `#F6BB54` | pill background, black text |
| priority Moderately low | `#BFE3FF` | pill background, black text |
| priority Low | `#E2E8F0` | pill background, black text (each level has its own colour; green is reserved for "funded") |
| funded | `#5CD66A` | 100% ring and the "mark bought" check |
| ring track | `#94A3B8` | unfilled part of the progress ring (3:1 on white, so 0% is still visible) |
| ring progress | `#1C1C1C` | filled part of a partly funded ring (turns `funded` green at 100%) |
| button dark | `#1C1C1C` | form submit and Retry buttons (white text); hover inverts to white |

## Type
- UI: Geist (variable), weights 400 / 700 / 900. Steps: brand name in the header 30px/900, budget figure 48px/700 (36px on phones, 30px for long amounts), page heading "Wishlist" 20px/900 in Geist Mono caps, item name 16px/900, body 14–16px, meta 12px.
- Mono: Geist Mono for section labels (uppercase), money and percentages. `tabular-nums` on all money.
- Inputs 16px on phones.

## Shape and depth
- Radius: cards and budget 16px, buttons 12px, inputs 6px, pills full.
- Borders do the work: 1px black on cards, no shadows. Dialog backdrop black at 70%.

## Components
- **Budget card:** orange, label in mono caps, big figure, a "covers N of M items" line, a white outlined icon button (edit budget) top-right.
- **Item card:** white, black outline. Name, saved / target in mono, priority pill, progress ring (56px) on the right; a check button replaces the ring when fully funded. Description below; a footer row holds "View item" on the left and Edit and Delete on the right.
- **Primary button:** purple fill, black bold text, 12px radius; hover inverts to black with purple text.
- **Dark button:** `#1C1C1C` fill, white bold text, 12px radius. Submits in dialogs, Retry.
- **Small outline buttons (item footer):** Edit is black-outlined, Delete is danger-outlined with danger text; both fill on hover. The confirm-delete button is a filled danger button.
- **Error card:** item-card shape with an 8px danger left edge and a warning icon.
- **Secondary button:** white with a dark outline.
- **State cards (empty, error):** same card shape and 16px padding as items; the empty card has a dashed outline. The budget card's space is kept (muted orange) while loading or on error.
- **Links:** coral, uppercase mono, underlined.
- **Dialogs:** off-white, 24px radius; full screen on phones for the item form.

## Motion
150–250ms, ease-out, transform and opacity only. Dialogs slide up 20px and fade.

## Exceptions

Approved departures from the rules above. Each applies only where it says.
