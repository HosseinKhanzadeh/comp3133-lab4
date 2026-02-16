const mongoose = require('mongoose');

// Validation regex patterns (human-readable purpose in comments)
const VALIDATION = {
  // City: letters and spaces only
  city: /^[A-Za-z\s]+$/,
  // Website: must start with http or https and contain a dot (valid URL pattern)
  website: /^https?:\/\/.+\..+/,
  // Zipcode: 12345-1234 format
  zipcode: /^\d{5}-\d{4}$/,
  // Phone: 1-123-123-1234 format
  phone: /^\d-\d{3}-\d{3}-\d{4}$/,
  // Email: standard email format
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

const geoSchema = new mongoose.Schema(
  {
    lat: { type: String, required: [true, 'Geo latitude is required'] },
    lng: { type: String, required: [true, 'Geo longitude is required'] },
  },
  { _id: false }
);

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, required: [true, 'Street is required'] },
    suite: { type: String, required: [true, 'Suite is required'] },
    city: {
      type: String,
      required: [true, 'City is required'],
      validate: {
        validator: (v) => VALIDATION.city.test(v),
        message: 'City must contain only letters and spaces',
      },
    },
    zipcode: {
      type: String,
      required: [true, 'Zipcode is required'],
      validate: {
        validator: (v) => VALIDATION.zipcode.test(v),
        message: 'Zipcode must be in format 12345-1234',
      },
    },
    geo: {
      type: geoSchema,
      required: [true, 'Address geo (lat, lng) is required'],
    },
  },
  { _id: false }
);

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Company name is required'] },
    catchPhrase: { type: String, required: [true, 'Company catchPhrase is required'] },
    bs: { type: String, required: [true, 'Company bs is required'] },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'] },
    username: {
      type: String,
      required: [true, 'Username is required'],
      minlength: [4, 'Username must be at least 4 characters'],
      maxlength: [100, 'Username must not exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      validate: {
        validator: (v) => VALIDATION.email.test(v),
        message: 'Please provide a valid email address',
      },
    },
    address: {
      type: addressSchema,
      required: [true, 'Address is required'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      validate: {
        validator: (v) => VALIDATION.phone.test(v),
        message: 'Phone must be in format 1-123-123-1234',
      },
    },
    website: {
      type: String,
      required: [true, 'Website is required'],
      validate: {
        validator: (v) => VALIDATION.website.test(v),
        message: 'Website must be a valid URL starting with http or https',
      },
    },
    company: {
      type: companySchema,
      required: [true, 'Company is required'],
    },
  },
  { timestamps: false }
);

module.exports = mongoose.model('User', userSchema);
