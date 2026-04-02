const Joi = require('joi');

const registerValidation = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('Viewer', 'Analyst', 'Admin').optional(),
  });
  return schema.validate(data);
};

const loginValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
  });
  return schema.validate(data);
};

const recordValidation = (data) => {
  const schema = Joi.object({
    amount: Joi.number().required(),
    type: Joi.string().valid('income', 'expense').required(),
    category: Joi.string().required(),
    date: Joi.date().optional(),
    notes: Joi.string().max(500).optional().allow(''),
  });
  return schema.validate(data);
};

module.exports = {
  registerValidation,
  loginValidation,
  recordValidation,
};
