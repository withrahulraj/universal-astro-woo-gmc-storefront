// Lucide icons (ISC licence, free for commercial use). Browse names at https://lucide.dev/icons
// To add one: import it here, add it to the map, use its name in store.config.json.
import bag from 'lucide-static/icons/shopping-bag.svg?raw';
import menu from 'lucide-static/icons/menu.svg?raw';
import x from 'lucide-static/icons/x.svg?raw';
import search from 'lucide-static/icons/search.svg?raw';
import truck from 'lucide-static/icons/truck.svg?raw';
import returns from 'lucide-static/icons/undo-2.svg?raw';
import lock from 'lucide-static/icons/lock.svg?raw';
import mail from 'lucide-static/icons/mail.svg?raw';
import phone from 'lucide-static/icons/phone.svg?raw';
import pin from 'lucide-static/icons/map-pin.svg?raw';
import clock from 'lucide-static/icons/clock.svg?raw';
import arrow from 'lucide-static/icons/arrow-right.svg?raw';
import minus from 'lucide-static/icons/minus.svg?raw';
import plus from 'lucide-static/icons/plus.svg?raw';
import ruler from 'lucide-static/icons/ruler.svg?raw';
import leaf from 'lucide-static/icons/leaf.svg?raw';
import wrench from 'lucide-static/icons/wrench.svg?raw';
import layers from 'lucide-static/icons/layers.svg?raw';
import box from 'lucide-static/icons/package.svg?raw';
import headset from 'lucide-static/icons/headset.svg?raw';
import heart from 'lucide-static/icons/heart.svg?raw';
import zap from 'lucide-static/icons/zap.svg?raw';
import droplets from 'lucide-static/icons/droplets.svg?raw';

// About a hundred more for clothing, care, lighting, furniture, flooring, tools, beauty, pets and so on: kit/icons/niche (Tabler, MIT). The list is in docs/icons.md.
const niche = Object.fromEntries(Object.entries(import.meta.glob<string>('../../kit/icons/niche/*.svg', { query: '?raw', import: 'default', eager: true })).map(([f, svg]) => [f.split('/').pop()!.slice(0, -4), svg]));

export const icons: Record<string, string> = {
  ...niche,
  bag, menu, x, search, truck, returns, lock, mail, phone, pin, clock, arrow, minus, plus,
  ruler, leaf, wrench, layers, box, headset, heart, zap, droplets,
};
