import Joi from "joi";

export const tableSchema = Joi.object({
    restaurant: Joi.string().required(),
    tableNumber: Joi.number().required(),
    capacity: Joi.number().min(1).required()
});

export const updateTableSchema = Joi.object({
    tableNumber: Joi.number().optional(),
    capacity: Joi.number().min(1).optional()
}).min(1);
