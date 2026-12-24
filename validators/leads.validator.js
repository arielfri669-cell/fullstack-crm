
const Joi = require("joi");

const leadSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  status: Joi.string()
    .valid("lead", "in-progress", "converted", "lost")
    .default("lead"),
  email: Joi.string().email().required(),
  // serviceId: Joi.string().required(),
  serviceId: Joi.string()
  .hex()
  .length(24)
  .required()
  .messages({
    "string.hex": "serviceId must contain only hexadecimal characters",
    "string.length": "serviceId must be exactly 24 characters",
    "any.required": "serviceId is required",
  }),

  
  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required(),
});

const validateLead = (leadData) => {
  const { error } = leadSchema.validate(leadData);

  if (error) {
    return error.details[0].message;
  }

  return null;
};

module.exports = {
  validateLead,
};
