const Joi = require("joi");

const serviceSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(100)
    .required(),

  description: Joi.string()
    .min(3)
    .max(500)
    .required(),

  price: Joi.number()
    .min(0)
    .required(),

  isActive: Joi.boolean()
    .default(true),
});

const validateService = (serviceData) => {
  const { error } = serviceSchema.validate(serviceData);

  if (error) {
    return error.details[0].message;
  }

  return null;
};

module.exports = {
  validateService,
};