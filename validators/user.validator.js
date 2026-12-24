
const Joi = require("joi");

const userSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  password: Joi.string().min(6).max(14).required(),

  email: Joi.string().email().required(),

  age: Joi.number().min(18).required(),

  city: Joi.string().min(3).required(),
  // role: Joi.string().valid("user", "manager", "admin").default("user"),

  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required(),
  zipCode: Joi.string().min(5).max(10).required(),
  address: Joi.string().min(5).max(100).required(),
});

const validateUser = (userData) => {
  const { error } = userSchema.validate(userData);

  if (error) {
    return error.details[0].message;
  }

  return null;
};

const updateUserSchema = userSchema
  .fork(["name", "email", "age", "city", "phone", "zipCode", "address"], (field) => field.optional())
  .fork(["password"], () => Joi.forbidden())
  .min(1);

const validateUserUpdate = (data) => {
  const { error } = updateUserSchema.validate(data);
  return error ? error.details[0].message : null;
};

module.exports = { validateUser, validateUserUpdate };
