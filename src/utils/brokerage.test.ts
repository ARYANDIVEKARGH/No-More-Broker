import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBrokerageSavings,
  filterProperties,
  formatCompactINR,
  formatINR,
  getBudgetSliderBounds,
  maskEmail,
  maskPhone,
  validateInquiryForm,
  validateListingForm,
} from './brokerage';
import { SEED_PROPERTIES } from '../data/seedProperties';

test('calculateBrokerageSavings computes rent brokerage (1 month) accurately', () => {
  const res = calculateBrokerageSavings('rent', 45000, false);
  assert.equal(res.brokerFee, 45000);
  assert.equal(res.gstAmount, 0);
  assert.equal(res.totalSaved, 45000);

  const withGst = calculateBrokerageSavings('rent', 45000, true);
  assert.equal(withGst.gstAmount, 8100);
  assert.equal(withGst.totalSaved, 53100);
});

test('calculateBrokerageSavings computes sale brokerage (2%) accurately', () => {
  const res = calculateBrokerageSavings('buy', 12000000, false);
  assert.equal(res.brokerFee, 240000);
  assert.equal(res.totalSaved, 240000);

  const withGst = calculateBrokerageSavings('buy', 12000000, true);
  assert.equal(withGst.gstAmount, 43200);
  assert.equal(withGst.totalSaved, 283200);
});

test('calculateBrokerageSavings handles zero or invalid values safely', () => {
  const res = calculateBrokerageSavings('rent', -100);
  assert.equal(res.totalSaved, 0);
});

test('formatINR and formatCompactINR format Indian Rupee notation cleanly', () => {
  assert.equal(formatINR(46000), '₹46,000');
  assert.equal(formatINR(200000), '₹2,00,000');
  assert.equal(formatCompactINR(38500000), '₹3.85 Cr');
  assert.equal(formatCompactINR(11800000), '₹1.18 Cr');
  assert.equal(formatCompactINR(850000), '₹8.5 L');
  assert.equal(formatCompactINR(46000), '₹46,000');
});

test('maskPhone and maskEmail conceal personal contact details', () => {
  const maskedPhone = maskPhone('+91 98452 71034');
  assert.ok(!maskedPhone.includes('98452'));
  assert.ok(maskedPhone.endsWith('34'));

  const maskedEmail = maskEmail('raghav.kulkarni@directhome.in');
  assert.ok(!maskedEmail.includes('kulkarni'));
  assert.ok(maskedEmail.startsWith('ra'));
  assert.ok(maskedEmail.endsWith('.in'));
});

test('filterProperties filters by rent/buy, BHK, furnishing, max budget, and search query', () => {
  const all = filterProperties(SEED_PROPERTIES, {
    listingType: 'all',
    bhk: 'all',
    furnishing: 'all',
    maxBudget: null,
    query: '',
  });
  assert.equal(all.length, 8);

  const rentOnly = filterProperties(SEED_PROPERTIES, {
    listingType: 'rent',
    bhk: 'all',
    furnishing: 'all',
    maxBudget: null,
    query: '',
  });
  assert.equal(rentOnly.length, 4);
  assert.ok(rentOnly.every((p) => p.listingType === 'rent'));

  const bengaluruUnder30k = filterProperties(SEED_PROPERTIES, {
    listingType: 'rent',
    bhk: 'all',
    furnishing: 'all',
    maxBudget: 30000,
    query: 'bengaluru',
  });
  assert.equal(bengaluruUnder30k.length, 2);

  const noMatches = filterProperties(SEED_PROPERTIES, {
    listingType: 'buy',
    bhk: 'Studio',
    furnishing: 'all',
    maxBudget: null,
    query: '',
  });
  assert.equal(noMatches.length, 0);
});

test('validateInquiryForm enforces required fields and returns empty errors when valid', () => {
  const invalid = validateInquiryForm({ senderName: '', moveInDate: '', message: 'hi' });
  assert.ok(invalid.senderName);
  assert.ok(invalid.moveInDate);
  assert.ok(invalid.message);

  const valid = validateInquiryForm({
    senderName: 'Aarav Sharma',
    moveInDate: '2027-01-15',
    message: 'Interested in visiting this apartment on Saturday morning.',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('validateListingForm catches missing/invalid fields and passes valid owner submissions', () => {
  const invalid = validateListingForm({
    title: 'Flat',
    listingType: 'rent',
    price: '0',
    deposit: '-5',
    bhk: '2 BHK',
    areaSqft: '50',
    locality: '',
    city: '',
    furnishing: 'Semi-Furnished',
    amenities: [],
    imageUrl: 'not-a-url',
    ownerName: 'A',
    ownerPhone: '1234',
    ownerEmail: 'bad-email',
  });
  assert.ok(invalid.title);
  assert.ok(invalid.price);
  assert.ok(invalid.deposit);
  assert.ok(invalid.areaSqft);
  assert.ok(invalid.locality);
  assert.ok(invalid.city);
  assert.ok(invalid.ownerName);
  assert.ok(invalid.ownerPhone);
  assert.ok(invalid.ownerEmail);
  assert.ok(invalid.imageUrl);

  const valid = validateListingForm({
    title: 'Bright 2BHK near Whitefield Metro',
    listingType: 'rent',
    price: '36000',
    deposit: '120000',
    bhk: '2 BHK',
    areaSqft: '1120',
    locality: 'Whitefield',
    city: 'Bengaluru',
    furnishing: 'Semi-Furnished',
    amenities: ['Lift', 'Covered Parking'],
    imageUrl: '',
    ownerName: 'Nikhil Rao',
    ownerPhone: '+91 98450 11223',
    ownerEmail: 'nikhil.rao@example.com',
  });
  assert.equal(Object.keys(valid).length, 0);
});

test('getBudgetSliderBounds produces exact step-aligned ranges', () => {
  for (const mode of ['all', 'rent', 'buy'] as const) {
    const { min, max, step } = getBudgetSliderBounds(mode);
    assert.equal((max - min) % step, 0);
  }
});

