const mongoose = require('mongoose');

const preferencesSchema = new mongoose.Schema(
  {
    density: { type: String, enum: ['comfortable', 'compact'], default: 'comfortable' },
    pageSize: { type: Number, enum: [10, 20, 50], default: 10 },
    sidebarCollapsed: { type: Boolean, default: false },
    reduceMotion: { type: Boolean, default: false },
    lowStockAlerts: { type: Boolean, default: true },
    lowStockThreshold: { type: Number, min: 1, max: 100, default: 10 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    externalId: { type: Number, required: true, unique: true }, // DummyJSON user id
    username: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    gender: { type: String },
    phone: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    bio: { type: String, trim: true, maxlength: 200, default: '' },
    location: { type: String, trim: true, maxlength: 60, default: '' },
    website: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    role: { type: String, default: 'user' },
    lastLoginAt: { type: Date },
    tokenVersion: { type: Number, default: 0 },
    preferences: { type: preferencesSchema, default: () => ({}) },
  },
  { timestamps: true }
);

// Only safe fields are sent to the frontend
userSchema.methods.toPublic = function toPublic() {
  return {
    id: this.id,
    username: this.username,
    email: this.email,
    firstName: this.firstName,
    lastName: this.lastName,
    fullName: `${this.firstName || ''} ${this.lastName || ''}`.trim(),
    gender: this.gender,
    phone: this.phone,
    avatar: this.avatar,
    bio: this.bio,
    location: this.location,
    website: this.website,
    company: this.company,
    role: this.role,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
    preferences: this.preferences,
  };
};

module.exports = mongoose.model('User', userSchema);
