// scenes.js — the six postcards and exactly where each pair of pictures
// disagrees. Coordinates live in panel space (600 x 352, see painters.js);
// `r` is the generous click radius around the changed detail, and `label`
// is the friendly name shown when a player finds it.

function diff(id, x, y, r, label) {
  return { id, x, y, r, label };
}

export const SCENES = [
  {
    id: 'bramble-lane',
    title: 'Bramble Lane Morning',
    blurb: 'A bakery, a bicycle and one very smug cat.',
    tile: 'linear-gradient(140deg,#ffb340,#ff6b5e)',
    diffs: [
      diff('sign-text', 247, 185, 54, 'The bakery sign changed its mind'),
      diff('cat-missing', 108, 268, 42, 'The cat left its wall'),
      diff('bike-color', 448, 306, 48, 'The bicycle got a new paint job'),
      diff('sun-shades', 72, 60, 40, 'The sun put on sunglasses'),
      diff('window-lit', 445, 196, 34, 'Somebody woke up upstairs'),
      diff('tree-apples', 540, 212, 54, 'Apples appeared on the tree'),
      diff('extra-bird', 388, 58, 32, 'A rosy bird joined the flock'),
    ],
  },
  {
    id: 'glasshouse',
    title: 'The Glasshouse at Noon',
    blurb: 'Ferns, frogs and one enormous monstera.',
    tile: 'linear-gradient(140deg,#57b24a,#1fa8a0)',
    diffs: [
      diff('butterfly-color', 392, 128, 36, 'The butterfly changed outfits'),
      diff('bloom-color', 66, 156, 38, 'Those blooms turned golden'),
      diff('frog-missing', 392, 280, 34, 'The frog hopped off'),
      diff('sign-text', 300, 33, 54, 'The sign now advertises cacti'),
      diff('clock-time', 300, 96, 36, 'The clock jumped ahead'),
      diff('hanging-extra', 486, 80, 46, 'A new plant hangs on the right'),
      diff('pot-missing', 462, 226, 42, 'A pot vanished from its saucer'),
      diff('can-moved', 204, 318, 50, 'The watering can wandered'),
    ],
  },
  {
    id: 'harbor-dusk',
    title: 'Harbor Dusk',
    blurb: 'Sails, gulls and the last light on the water.',
    tile: 'linear-gradient(140deg,#7a4a7e,#e2705e)',
    diffs: [
      diff('sail-color', 334, 198, 56, 'The big sail turned pink'),
      diff('lighthouse-stripes', 70, 182, 50, 'The lighthouse was repainted'),
      diff('sign-number', 394, 267, 50, 'This is pier six now, apparently'),
      diff('moon-full', 528, 54, 36, 'The moon filled itself in'),
      diff('flag-missing', 491, 183, 32, 'The little boat lost its flag'),
      diff('buoy-missing', 182, 266, 36, 'The buoy slipped away'),
      diff('extra-barrel', 518, 320, 42, 'A purple barrel replaced the gull'),
      diff('lamp-lit', 565, 270, 36, 'The pier lamp switched on'),
    ],
  },
  {
    id: 'night-market',
    title: 'Night Market Corner',
    blurb: 'Noodles, fruit, tea and a thousand small lights.',
    tile: 'linear-gradient(140deg,#173a4d,#c94f6d)',
    diffs: [
      diff('sign-text', 300, 111, 54, 'Fruit became sweets overnight'),
      diff('fruit-color', 262, 228, 44, 'The apples ripened green'),
      diff('fan-color', 490, 174, 38, 'The middle fan changed colour'),
      diff('lights-missing', 300, 52, 54, 'A whole string of lights went out'),
      diff('awning-color', 490, 140, 52, 'The tea stall got a purple awning'),
      diff('steam-missing', 104, 208, 42, 'The noodle steam vanished'),
      diff('price-number', 173, 273, 30, 'Prices went up, sadly'),
      diff('extra-crate', 572, 296, 42, 'Another crate got stacked'),
      diff('cat-missing', 52, 306, 40, 'The market cat clocked off'),
    ],
  },
  {
    id: 'observatory',
    title: 'Observatory Hill',
    blurb: 'Comets, constellations and one watchful owl.',
    tile: 'linear-gradient(140deg,#1d2a5e,#3f8f7a)',
    diffs: [
      diff('comet-missing', 478, 58, 48, 'The comet streaked away'),
      diff('owl-missing', 76, 112, 42, 'The owl left its branch'),
      diff('telescope-flip', 452, 268, 54, 'The telescope swung around'),
      diff('planet-ring', 134, 56, 46, 'The planet lost its ring'),
      diff('star-missing', 318, 52, 32, 'The Kettle lost a star'),
      diff('vane-flip', 280, 128, 42, 'The weather vane turned'),
      diff('sign-text', 280, 219, 62, 'It is a planetarium now'),
      diff('window-lit', 226, 271, 34, 'A window lit up'),
      diff('scarf-color', 516, 276, 36, 'A teal scarf tonight'),
      diff('fireflies-extra', 538, 316, 48, 'Fireflies gathered on the right'),
    ],
  },
  {
    id: 'snowy-square',
    title: 'Snowy Village Square',
    blurb: 'A winter fair, a frozen pond and a proud snowman.',
    tile: 'linear-gradient(140deg,#7ec8e8,#3a6fd8)',
    diffs: [
      diff('star-missing', 196, 158, 34, 'The pine lost its star'),
      diff('duck-missing', 356, 322, 38, 'The duck skated off'),
      diff('snowman-hat', 486, 222, 38, 'A bobble hat, not a top hat'),
      diff('clock-time', 300, 168, 42, 'The tower clock tells another time'),
      diff('sign-text', 328, 207, 64, 'Fair became fare'),
      diff('wreath-missing', 90, 252, 32, 'The door wreath is gone'),
      diff('window-lit', 555, 216, 34, 'A window lit up'),
      diff('presents-missing', 90, 306, 46, 'The presents slid off the sled'),
      diff('scarf-color', 486, 262, 36, 'The snowman swapped scarves'),
      diff('robin-missing', 562, 252, 36, 'The robin flew away'),
    ],
  },
];

export function sceneByIndex(index) {
  return SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length];
}
