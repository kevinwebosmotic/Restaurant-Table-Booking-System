import Joi from "joi";

export const restaurantSchema = Joi.object({

  name: Joi.string()
    .min(2)
    .max(100)
    .required(),

  address: Joi.string()
    .required(),

  contact: Joi.string()
    .min(8)
    .max(20)
    .required(),

  description: Joi.string()
    .max(500)
    .optional(),

  openingHours: Joi.array().items(
    Joi.object({
      day: Joi.string().valid("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN").required(),
      slots: Joi.array().items(
        Joi.object({
          start: Joi.string().required(),
          end: Joi.string().required()
        })
      ).required()
    })
  ).required()

});