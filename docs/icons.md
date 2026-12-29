# Icon names

Use a name in `copy.values` (`"icon": "hanger"`) or `<Icon name="hanger" />`. All are outline icons of the same weight, so they look like one family. Take an icon only when it says something: three facts with icons are plenty.

| Topic | Names |
|---|---|
| Clothing | `hanger`, `shirt`, `jacket`, `shoe`, `sock`, `ruler-measure`, `needle-thread` |
| Fabric care | `wash`, `wash-hand`, `wash-machine`, `wash-temperature-3`, `wash-temperature-4`, `wash-dryclean`, `wash-dry-flat`, `wash-dry-shade`, `wash-tumble-dry`, `wash-tumble-off`, `wash-dry-hang`, `bleach-off`, `ironing-1`, `ironing-2`, `ironing-off` |
| Jewellery | `diamond`, `sunglasses`, `device-watch`, `sparkles` |
| Lighting | `lamp`, `lamp-2`, `bulb`, `candle`, `plug`, `sun-low`, `sun-high`, `color-filter` |
| Furniture | `sofa`, `armchair`, `desk`, `bed`, `dimensions`, `weight`, `door`, `wood`, `tools` |
| Flooring | `texture`, `grid-4x4`, `square-half`, `stairs`, `ruler-2`, `wall`, `brush` |
| Tools | `hammer`, `battery-automotive`, `engine`, `car`, `tool` |
| Electronics | `battery-3`, `bluetooth`, `usb`, `headphones`, `device-speaker`, `wifi`, `plug-connected` |
| Beauty | `perfume`, `flower`, `leaf-2`, `droplet-half`, `moon` |
| Children | `baby-carriage`, `horse-toy`, `puzzle`, `balloon` |
| Pets | `paw`, `dog`, `cat`, `dog-bowl`, `bone` |
| Kitchen | `tools-kitchen-2`, `mug`, `microwave`, `cooker`, `chef-hat`, `bottle`, `temperature` |
| Outdoor | `tent`, `plant-2`, `bike`, `campfire`, `umbrella`, `wind`, `mountain` |
| Delivery | `package`, `truck-delivery`, `truck-return`, `gift`, `recycle`, `shield-check`, `credit-card`, `certificate`, `calendar-time`, `map-pin` |
| General, built in | `truck`, `returns`, `lock`, `mail`, `phone`, `pin`, `clock`, `ruler`, `leaf`, `wrench`, `layers`, `box`, `headset`, `heart`, `zap`, `droplets` |

- **Care symbols:** on product pages with a part called "Care", the symbols for hand wash, dry flat, do not bleach and so on appear by themselves next to the text, but only for what the text says. Write the care text in plain words: "Hand wash cold. Dry flat. Do not bleach."
- `certificate` and `shield-check` need a real certificate or a real protection behind them.
- **Need another one?** [Tabler](https://tabler.io/icons) has more than 5,000 in the same style. Save the outline SVG in `starter/kit/icons/niche/`, and its file name is the icon name. For Lucide, add it in `src/lib/icons.ts`.
- **Payment icons** are in `public/payments/`. Never draw them yourself.

Sources: [Tabler Icons](https://github.com/tabler/tabler-icons) by Paweł Kuna, MIT, and [Lucide](https://lucide.dev), ISC. The licence files are next to the icons.
