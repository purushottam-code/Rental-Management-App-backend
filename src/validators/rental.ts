import Joi from "joi";

const rentalItemSchema = Joi.object({
  id: Joi.string().required(),
  category: Joi.string()
    .valid("Construction Vehicle", "Machinery", "Others")
    .required(),
  item: Joi.string().required(),
  quantity: Joi.number().integer().min(1).required(),
});

const attachmentSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required(),
  url: Joi.string().uri().required(),
  type: Joi.string().trim().min(1).max(255).required(),
  size: Joi.number().integer().min(0).required(),
});

export const createRentalSchema = Joi.object({
  customerCompany: Joi.string().trim().min(2).max(255).required(),
  customerPIC: Joi.string().trim().min(2).max(255).required(),
  handoverPerson: Joi.string().trim().min(2).max(255).required(),
  contactPhone: Joi.string().trim().min(10).max(20).required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().greater(Joi.ref("startDate")).required(),
  items: Joi.array().items(rentalItemSchema).min(1).required(),
  attachments: Joi.array().items(attachmentSchema).optional().default([]),
});

export const updateRentalSchema = Joi.object({
  customerCompany: Joi.string().trim().min(2).max(255).optional(),
  customerPIC: Joi.string().trim().min(2).max(255).optional(),
  handoverPerson: Joi.string().trim().min(2).max(255).optional(),
  contactPhone: Joi.string().trim().min(10).max(20).optional(),
  rentalCategory: Joi.string()
    .valid("Construction Vehicle", "Machinery", "Others")
    .optional(),
  rentalItem: Joi.string().trim().min(2).max(255).optional(),
  quantity: Joi.number().integer().min(1).optional(),
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional(),
  orderStatus: Joi.string()
    .valid(
      "Order received",
      "Estimation in progress",
      "Estimation confirmed",
      "Contract in Progress",
      "Contract done",
      "Order Done"
    )
    .optional(),
  rentalStatus: Joi.string()
    .valid(
      "Todo",
      "Vehicle under preparation",
      "Vehicle allocation done",
      "Vehicle inspection in progress",
      "Vehicle inspection done",
      "Driver allocation done",
      "Handover place confirmed"
    )
    .optional(),
  position: Joi.number().integer().min(0).optional(),
  attachments: Joi.array().items(attachmentSchema).optional(),
}).custom((value, helpers) => {
  // If both dates are provided, ensure endDate is after startDate
  if (value.startDate && value.endDate && value.endDate <= value.startDate) {
    return helpers.message({
      custom: "End date must be after start date",
    });
  }
  return value;
});

export const getRentalsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().max(255).optional(),
  category: Joi.string()
    .valid("Construction Vehicle", "Machinery", "Others")
    .optional(),
  orderStatus: Joi.string()
    .valid(
      "Order received",
      "Estimation in progress",
      "Estimation confirmed",
      "Contract in Progress",
      "Contract done",
      "Order Done"
    )
    .optional(),
  rentalStatus: Joi.string()
    .valid(
      "Todo",
      "Vehicle under preparation",
      "Vehicle allocation done",
      "Vehicle inspection in progress",
      "Vehicle inspection done",
      "Driver allocation done",
      "Handover place confirmed"
    )
    .optional(),
  sortBy: Joi.string()
    .valid("orderDate", "startDate", "endDate", "customerCompany", "position")
    .default("orderDate"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
  archived: Joi.boolean().optional(),
});
