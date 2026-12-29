// Public tracking pages of the carriers. Use only the ones the store ships with.
export const carriers: Record<string, { name: string; url: (n: string) => string }> = {
  usps: { name: 'USPS', url: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}` },
  ups: { name: 'UPS', url: (n) => `https://www.ups.com/track?tracknum=${n}` },
  fedex: { name: 'FedEx', url: (n) => `https://www.fedex.com/fedextrack/?trknbr=${n}` },
  dhl: { name: 'DHL', url: (n) => `https://www.dhl.com/global-en/home/tracking.html?tracking-id=${n}` },
  royalmail: { name: 'Royal Mail', url: (n) => `https://www.royalmail.com/track-your-item#/tracking-results/${n}` },
  canadapost: { name: 'Canada Post', url: (n) => `https://www.canadapost-postescanada.ca/track-reperage/en#/details/${n}` },
  auspost: { name: 'Australia Post', url: (n) => `https://auspost.com.au/mypost/track/details/${n}` },
  '17track': { name: 'International parcel (17TRACK)', url: (n) => `https://t.17track.net/en#nums=${n}` },
};
