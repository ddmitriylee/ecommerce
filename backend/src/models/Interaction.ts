import mongoose, { Document, Schema } from 'mongoose';

export interface IInteraction extends Document {
  userId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  type: 'view' | 'like' | 'purchase' | 'rating';
  ratingValue?: number;
  createdAt: Date;
}

const InteractionSchema = new Schema<IInteraction>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  type: {
    type: String,
    enum: ['view', 'like', 'purchase', 'rating'],
    required: true,
  },
  ratingValue: {
    type: Number,
    min: 1,
    max: 5,
    validate: {
      validator: function(this: IInteraction, value: number | undefined) {
        if (this.type === 'rating') {
          return value !== undefined && value >= 1 && value <= 5;
        }
        return true;
      },
      message: 'ratingValue is required and must be 1-5 when type is rating',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes for performance
InteractionSchema.index({ userId: 1, createdAt: -1 });
InteractionSchema.index({ productId: 1 });
InteractionSchema.index({ userId: 1, productId: 1, type: 1 });
InteractionSchema.index({ userId: 1, type: 1 });

export const Interaction = mongoose.model<IInteraction>('Interaction', InteractionSchema);

