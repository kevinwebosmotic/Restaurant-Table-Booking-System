
import { Router } from "express";
import { createTable, deleteTable, getTables, updateTable } from "./table.controller";
import { auth } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { tableSchema, updateTableSchema } from "./table.validator";
import { requireOwner } from "../middlewares/role.middleware";

const router = Router();

router.post("/", auth, requireOwner, validate(tableSchema), createTable);
router.get("/:restaurantId", getTables);
router.put("/:id", auth, requireOwner, validate(updateTableSchema), updateTable);
router.delete("/:id", auth, requireOwner, deleteTable);

export default router;
