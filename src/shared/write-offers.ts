import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

import type { MockServerOffer } from '../types/mock-server-data.type.js';

import { generateOffer } from './generate-offer.js';
import { getRandomItem } from './random.js';
import { convertOfferToTsv } from './offer-to-tsv.js';

function* generateTsvLines(
  count: number,
  mockOffers: MockServerOffer[]
): Generator<string> {
  for (let index = 0; index < count; index++) {
    const offer = generateOffer(getRandomItem(mockOffers));
    yield `${convertOfferToTsv(offer)}\n`;
  }
}

export async function writeOffers(
  count: number,
  filePath: string,
  mockOffers: MockServerOffer[]
): Promise<void> {
  await pipeline(
    generateTsvLines(count, mockOffers),
    createWriteStream(filePath, { encoding: 'utf-8' })
  );
}
