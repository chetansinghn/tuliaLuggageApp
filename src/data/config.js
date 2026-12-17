// Demo assumptions. Change these to try other commercial rules; none are confirmed policy.
export const DEMO_OTP = '4829'
export const PRICING = {
  pickupBase: 450, pickupKm: 45, transportBase: 650, transportKm: 65, deliveryBase: 450, deliveryKm: 45,
  extraBag: 120, immediate: 300, serviceFee: 0.03, vat: 0.16,
  storageDay: { cabin: 200, medium: 300, large: 400, oversize: 600 },
  longStay: [[14, 0.2], [7, 0.1]], promo: { KARIBU10: 0.1 },
}
export const SERVICES = {
  pickup: { name: 'Luggage pickup', short: 'Pickup', photo: 'bellhop', line: 'We collect from your door and hold your bags at a Tulia vault, free for 24 hours.', from: 'addr', to: 'hub', cta: 'Collected from you' },
  storage: { name: 'Luggage storage', short: 'Storage', photo: 'stack', line: 'Drop off at a vault. Sealed, racked and watched around the clock, priced by the day.', from: 'hub', to: 'hub', days: true, cta: 'Dropped at a vault' },
  transport: { name: 'Luggage transportation', short: 'Transport', photo: 'van', line: 'Door to door across Nairobi. Your bags go straight there while you go elsewhere.', from: 'addr', to: 'addr', cta: 'Point to point' },
  delivery: { name: 'Luggage delivery', short: 'Delivery', photo: 'handover', line: 'From a Tulia vault to your hotel, home or terminal, handed over against a code.', from: 'hub', to: 'addr', cta: 'From vault to you' },
  ps: { name: 'Pickup + storage', short: 'Pickup + storage', photo: 'claim', line: 'Collected at your door, stored for as long as you need.', from: 'addr', to: 'hub', days: true, combo: true },
  psd: { name: 'Pickup + storage + delivery', short: 'Full journey', photo: 'lounge', line: 'We collect, store, then bring your bags wherever you are next.', from: 'addr', to: 'hub', then: 'addr', days: true, combo: true, best: true },
}
export const SIZES = { cabin: ['Cabin', 'Up to 55 cm'], medium: ['Medium', '56 to 67 cm'], large: ['Large', '68 to 78 cm'], oversize: ['Oversize', 'Over 78 cm'] }
export const WEIGHTS = ['Under 10 kg', '10 to 20 kg', '20 to 32 kg', 'Over 32 kg']
export const BAGS = { hard: ['Hard-shell suitcase', 'b_hard'], soft: ['Soft-side suitcase', 'b_soft'], cabin: ['Cabin trolley', 'b_cabin'], backpack: ['Travel backpack', 'b_backpack'], day: ['Day pack', 'b_daypack'], vanity: ['Vanity case', 'b_vanity'], trunk: ['Trunk or vintage case', 'b_trunk'] }
export const ADDONS = [
  { id: 'cover', name: 'Extended cover', line: 'Raises cover to KES 250,000 per bag', price: 350, per: 'bag' },
  { id: 'wrap', name: 'Protective wrap', line: 'Film wrap before sealing', price: 250, per: 'bag' },
  { id: 'care', name: 'White-glove handling', line: 'Two handlers, upright transport only', price: 900, per: 'booking' },
  { id: 'priority', name: 'Priority dispatch', line: 'Closest handler, no shared route', price: 600, per: 'booking' },
]
export const STAGES = {
  confirmed: ['Booking confirmed', 'We have your booking'], assigned: ['Handler assigned', 'A vetted handler took your job'], enroute: ['Handler on the way', 'Heading to the pickup point'],
  arrived: ['Handler arrived', 'At your pickup point'], verified: ['Luggage verified', 'Count and condition recorded'], sealed: ['Luggage sealed', 'Tamper-evident seals applied'],
  picked: ['Pickup completed', 'Your bags are in our custody'], transit: ['In transit', 'On the road'], stored: ['Stored', 'Checked in at the vault'],
  out: ['Out for delivery', 'On the way to you'], delivered: ['Delivered', 'Handed over and signed for'], completed: ['Booking completed', 'All done'],
}
export const SLOTS = ['06:00 – 08:00', '08:00 – 10:00', '10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00', '18:00 – 20:00', '20:00 – 22:00']
export const INCIDENTS = { seal_mismatch: 'Seal number does not match', seal_damaged: 'Seal is damaged', damaged: 'Damaged luggage', missing: 'Missing luggage', unavailable: 'Customer unavailable', failed_pickup: 'Pickup could not be completed', failed_delivery: 'Delivery could not be completed' }
export const stagesFor = (b) => {
  const base = ['confirmed', 'assigned', 'enroute', 'arrived', 'verified', 'sealed', 'picked']
  if (b.service === 'transport') return [...base, 'transit', 'delivered', 'completed']
  if (b.service === 'delivery') return [...base, 'out', 'delivered', 'completed']
  const mid = b.service === 'storage' ? [...base, 'stored'] : [...base, 'transit', 'stored']
  return b.service === 'psd' || b.dr || b.deliveries?.length ? [...mid, 'out', 'delivered', 'completed'] : [...mid, 'completed']
}
