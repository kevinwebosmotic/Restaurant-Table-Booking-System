import Joi from "joi";

export const bookingSchema = Joi.object({

  restaurant: Joi.string()
    .required(),

  table: Joi.string()
    .required(),

  bookingDate: Joi.date()
    .required(),

  contact: Joi.object({
    phone: Joi.string().required(),
    email: Joi.string().email().required()
  }).required(),

  startTime: Joi.string()
    .required(),

  endTime: Joi.string()
    .required()

});