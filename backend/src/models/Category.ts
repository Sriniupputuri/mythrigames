import mongoose, { Document, Schema } from "mongoose";

export interface ICategory extends Document {
  label: string;
  icon: string;
  filterType: "category" | "tag" | "all";
  filterValue: string;
  section: "featured" | "regular";
  order: number;
}

const CategorySchema = new Schema<ICategory>(
  {
    label:       { type: String, required: true, trim: true },
    icon:        { type: String, required: true, trim: true },
    filterType:  { type: String, enum: ["category", "tag", "all"], required: true },
    filterValue: { type: String, default: "", trim: true },
    section:     { type: String, enum: ["featured", "regular"], required: true },
    order:       { type: Number, default: 0 },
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

CategorySchema.index({ section: 1, order: 1 });

export default mongoose.model<ICategory>("Category", CategorySchema);
