import express from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/roleAuth.middleware.js";
import {
  createPolicy,
  getAllPolicies,
  getRecommendedPolicies,
  buyPolicy,
  togglePolicyStatus,
  updatePolicy,
  deletePolicy,
  verifyPayment,
  getMyPurchasedPolicies,
} from "../controllers/policy.controller.js";
import { uploadApplicationMedia } from "../config/multer.js";

const router = express.Router();

// Admin routes
router.post("/", verifyJWT, authorizeRoles("admin"), createPolicy);
router.get("/all", verifyJWT, authorizeRoles("admin"), getAllPolicies);
router.patch("/:policyId/toggle", verifyJWT, authorizeRoles("admin"), togglePolicyStatus);
router.put("/:policyId", verifyJWT, authorizeRoles("admin"), updatePolicy);
router.delete("/:policyId", verifyJWT, authorizeRoles("admin"), deletePolicy);

// Farmer routes
router.get("/recommended", verifyJWT, authorizeRoles("farmer"), getRecommendedPolicies);
router.get("/my-purchases", verifyJWT, authorizeRoles("farmer"), getMyPurchasedPolicies);
router.post("/buy", verifyJWT, authorizeRoles("farmer"), uploadApplicationMedia, buyPolicy);
router.post("/payment/verify", verifyJWT, authorizeRoles("farmer"), verifyPayment);

export default router;
