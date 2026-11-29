// A tiny xorshift generator. Every random thing in LONTAR draws from one of these, seeded from
// the URL, so a screenshot scene, the dust and the crowd behave the same on every run.

export function createRng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  return {
    next() {
      s ^= s << 13;
      s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5;
      s >>>= 0;
      return s / 4294967296;
    },
    range(a, b) {
      return a + (b - a) * this.next();
    },
    chance(p) {
      return this.next() < p;
    },
    pick(list) {
      return list[Math.floor(this.next() * list.length) % list.length];
    },
  };
}
