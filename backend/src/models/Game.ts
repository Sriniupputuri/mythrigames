import mongoose, { Document, Schema } from "mongoose";

export interface IGame extends Document {
  slug: string;
  title: string;
  description: string;
  thumbnail: string;
  embedUrl: string;
  embedWidth?: number;
  embedHeight?: number;
  previewVideo?: string;
  instructions?: string;
  category: string;
  tags: string[];
  featured: boolean;
  plays: number;
  rating: number;
}

const GameSchema = new Schema<IGame>(
  {
    slug:        { type: String, required: true, unique: true, trim: true },
    title:       { type: String, required: true, trim: true },
    description: { type: String, required: true },
    thumbnail:   { type: String, required: true },
    embedUrl:    { type: String, required: true },
    embedWidth:  { type: Number },
    embedHeight: { type: Number },
    previewVideo:{ type: String },
    instructions:{ type: String },
    category:    { type: String, required: true },
    tags:        { type: [String], default: [] },
    featured:    { type: Boolean, default: false },
    plays:       { type: Number, default: 0 },
    rating:      { type: Number, default: 0 },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id;
        return ret;
      },
    },
  }
);

GameSchema.index({ category: 1 });
GameSchema.index({ title: "text", tags: "text" });

export default mongoose.model<IGame>("Game", GameSchema);
