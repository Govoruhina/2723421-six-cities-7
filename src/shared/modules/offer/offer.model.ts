import { HydratedDocument, model, type InferSchemaType } from 'mongoose';

import { OfferSchema } from './offer.schema.js';

export type OfferDocument = HydratedDocument<
  InferSchemaType<typeof OfferSchema>
>;

export const OfferModel = model<OfferDocument>('Offer', OfferSchema);
