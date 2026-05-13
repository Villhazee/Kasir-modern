const { z } = require('zod');

const idParam = z.coerce.number().int().positive();

const loginSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(4).max(100),
});

const registerSchema = z.object({
  username: z.string().min(3).max(50),
  name: z.string().min(2).max(100),
  password: z.string().min(4).max(100),
  role: z.enum(['admin', 'kasir']).default('kasir'),
});

const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  password: z.string().min(4).max(100).optional(),
  role: z.enum(['admin', 'kasir']).optional(),
  active: z.boolean().optional(),
});

const menuCategorySchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(255).optional().nullable(),
});

const menuSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(500).optional().nullable(),
  price: z.coerce.number().min(0),
  cost: z.coerce.number().min(0).optional().default(0),
  imageUrl: z.string().max(500).optional().nullable(),
  categoryId: z.coerce.number().int().positive().optional().nullable(),
  available: z.coerce.boolean().optional().default(true),
});

const ingredientSchema = z.object({
  name: z.string().min(1).max(120),
  unit: z.string().min(1).max(20).default('pcs'),
  stock: z.coerce.number().min(0).default(0),
  minStock: z.coerce.number().min(0).default(0),
  costPerUnit: z.coerce.number().min(0).default(0),
});

const stockAdjustmentSchema = z.object({
  delta: z.coerce.number(),
  reason: z.string().max(255).optional(),
});

const recipeSchema = z.object({
  items: z
    .array(
      z.object({
        ingredientId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().positive(),
      }),
    )
    .min(0),
});

const transactionItemSchema = z.object({
  menuId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().positive(),
  note: z.string().max(255).optional().nullable(),
});

const createTransactionSchema = z.object({
  items: z.array(transactionItemSchema).min(1),
  paymentMethodCode: z.string().min(1).max(40),
  paid: z.coerce.number().min(0).optional().default(0),
  discount: z.coerce.number().min(0).optional().default(0),
  tax: z.coerce.number().min(0).optional().default(0),
  customerName: z.string().max(120).optional().nullable(),
  note: z.string().max(500).optional().nullable(),
});

const expenseCategorySchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(255).optional().nullable(),
});

const expenseSchema = z.object({
  categoryId: z.coerce.number().int().positive().optional().nullable(),
  title: z.string().min(1).max(150),
  amount: z.coerce.number().min(0),
  note: z.string().max(500).optional().nullable(),
  occurredAt: z.string().min(8).max(20),
});

const paymentMethodSchema = z.object({
  code: z.string().min(1).max(40),
  name: z.string().min(1).max(100),
  type: z.enum(['cash', 'ewallet', 'qris', 'card']),
  provider: z.string().max(60).optional().nullable(),
  active: z.coerce.boolean().optional().default(true),
});

const webhookSchema = z.object({
  referenceId: z.string().min(1),
  status: z.enum(['paid', 'failed']).default('paid'),
  rawResponse: z.any().optional(),
});

module.exports = {
  idParam,
  loginSchema,
  registerSchema,
  updateUserSchema,
  menuCategorySchema,
  menuSchema,
  ingredientSchema,
  stockAdjustmentSchema,
  recipeSchema,
  transactionItemSchema,
  createTransactionSchema,
  expenseCategorySchema,
  expenseSchema,
  paymentMethodSchema,
  webhookSchema,
};
