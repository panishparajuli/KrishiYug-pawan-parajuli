import fs from "fs";
import path from "path";
import { asyncHandler } from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import Policy from "../models/policy.model.js";
import User from "../models/user.model.js";
import PolicyPurchase from "../models/policyPurchase.model.js";
import cloudinary from "../config/cloudinary.js";
import { isCloudinaryConfigured } from "../utils/cloudinaryStatus.js";
import { policyCreationSchema } from "../utils/validation.schemas.js";
import crypto from "crypto";

// Helper function to upload buffer to Cloudinary
const uploadToCloudinary = (buffer, folder, resourceType = "image") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

const normalizeRegions = (regions) => {
  if (!regions) return [];

  if (Array.isArray(regions)) {
    return regions.map((region) => String(region).trim()).filter(Boolean);
  }

  if (typeof regions === "string") {
    return regions
      .split(",")
      .map((region) => region.trim())
      .filter(Boolean);
  }

  return [];
};

const parsePolicyPayload = (body) => {
  const payload = {
    name: body.name,
    description: body.description,
    coverageAmount: Number(body.coverageAmount),
    premium: Number(body.premium),
    policyType: body.policyType,
    applicableRegions: normalizeRegions(body.applicableRegions),
    insuranceCompanyId: body.insuranceCompanyId,
    isActive: typeof body.isActive === "boolean" ? body.isActive : undefined,
  };

  const result = policyCreationSchema.safeParse(payload);

  if (!result.success) {
    const errorList = result.error?.errors || result.error?.issues || [];
    const errors = errorList.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));
    throw new ApiError(400, "Validation failed", errors);
  }

  return result.data;
};

// Admin creates a new policy
export const createPolicy = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    coverageAmount,
    premium,
    policyType,
    applicableRegions,
    insuranceCompanyId,
    isActive,
  } = parsePolicyPayload(req.body);

  // Validate insurance company exists and has correct role
  const insuranceCompany = await User.findById(insuranceCompanyId);
  if (!insuranceCompany || insuranceCompany.role !== "insurance_company") {
    throw new ApiError(400, "Invalid insurance company ID");
  }

  const policy = await Policy.create({
    name,
    description,
    coverageAmount,
    premium,
    policyType,
    applicableRegions: applicableRegions || [],
    insuranceCompanyId,
    isActive: typeof isActive === "boolean" ? isActive : true,
  });

  const populatedPolicy = await Policy.findById(policy._id).populate(
    "insuranceCompanyId",
    "name companyName"
  );

  res.status(201).json(
    new ApiResponse(201, populatedPolicy, "Policy created successfully")
  );
});

// Get all policies (admin view)
export const getAllPolicies = asyncHandler(async (req, res) => {
  const policies = await Policy.find()
    .populate("insuranceCompanyId", "name companyName")
    .sort("-createdAt");

  res.status(200).json(
    new ApiResponse(200, policies, "Policies retrieved successfully")
  );
});

// Get recommended policies for farmer based on profile
export const getRecommendedPolicies = asyncHandler(async (req, res) => {
  const farmer = req.user;

  let filter = { isActive: true };

  if (farmer.farmerDetails) {
    // Match farm type
    if (farmer.farmerDetails.farmType === "livestock") {
      filter.policyType = "livestock";
    } else if (farmer.farmerDetails.farmType === "crop") {
      filter.policyType = { $in: ["crop", "weather"] };
    }

    // Match region if available
    if (farmer.farmerDetails.location?.region) {
      filter.$or = [
        { applicableRegions: { $in: [farmer.farmerDetails.location.region] } },
        { applicableRegions: { $size: 0 } }, // Policies with no region restrictions
      ];
    }
  }

  const policies = await Policy.find(filter).populate(
    "insuranceCompanyId",
    "name companyName"
  );

  res.status(200).json(
    new ApiResponse(
      200,
      {
        policies,
        farmerProfile: farmer.farmerDetails ? {
          farmType: farmer.farmerDetails.farmType,
          region: farmer.farmerDetails.location?.region,
        } : null,
      },
      "Recommended policies retrieved successfully"
    )
  );
});

// Farmer buys a policy (initiates application and eSewa payment)
export const buyPolicy = asyncHandler(async (req, res) => {
  const { policyId } = req.body;
  const farmerId = req.user._id;

  const policy = await Policy.findById(policyId);
  if (!policy || !policy.isActive) {
    throw new ApiError(404, "Policy not available");
  }

  let lalpurjaImageUrl = "";
  let citizenshipImageUrl = "";

  const localFallback = !isCloudinaryConfigured();
  const backendBase = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3000}`;

  if (req.files) {
    if (req.files.lalpurjaImage && req.files.lalpurjaImage[0]) {
      try {
        if (localFallback) {
          const filename = `lalpurja_${Date.now()}-${Math.round(Math.random() * 1e9)}.jpg`;
          const uploadsDir = path.join(process.cwd(), 'uploads', 'policies', String(farmerId));
          fs.mkdirSync(uploadsDir, { recursive: true });
          fs.writeFileSync(path.join(uploadsDir, filename), req.files.lalpurjaImage[0].buffer);
          lalpurjaImageUrl = `${backendBase}/uploads/policies/${farmerId}/${filename}`;
        } else {
          const result = await uploadToCloudinary(
            req.files.lalpurjaImage[0].buffer,
            "krishiyug/policies"
          );
          lalpurjaImageUrl = result.secure_url;
        }
      } catch (err) {
        console.error("Cloudinary upload failed for lalpurjaImage, falling back to local:", err.message);
        const filename = `lalpurja_${Date.now()}-${Math.round(Math.random() * 1e9)}.jpg`;
        const uploadsDir = path.join(process.cwd(), 'uploads', 'policies', String(farmerId));
        fs.mkdirSync(uploadsDir, { recursive: true });
        fs.writeFileSync(path.join(uploadsDir, filename), req.files.lalpurjaImage[0].buffer);
        lalpurjaImageUrl = `${backendBase}/uploads/policies/${farmerId}/${filename}`;
      }
    }
    if (req.files.citizenshipImage && req.files.citizenshipImage[0]) {
      try {
        if (localFallback) {
          const filename = `citizenship_${Date.now()}-${Math.round(Math.random() * 1e9)}.jpg`;
          const uploadsDir = path.join(process.cwd(), 'uploads', 'policies', String(farmerId));
          fs.mkdirSync(uploadsDir, { recursive: true });
          fs.writeFileSync(path.join(uploadsDir, filename), req.files.citizenshipImage[0].buffer);
          citizenshipImageUrl = `${backendBase}/uploads/policies/${farmerId}/${filename}`;
        } else {
          const result = await uploadToCloudinary(
            req.files.citizenshipImage[0].buffer,
            "krishiyug/policies"
          );
          citizenshipImageUrl = result.secure_url;
        }
      } catch (err) {
        console.error("Cloudinary upload failed for citizenshipImage, falling back to local:", err.message);
        const filename = `citizenship_${Date.now()}-${Math.round(Math.random() * 1e9)}.jpg`;
        const uploadsDir = path.join(process.cwd(), 'uploads', 'policies', String(farmerId));
        fs.mkdirSync(uploadsDir, { recursive: true });
        fs.writeFileSync(path.join(uploadsDir, filename), req.files.citizenshipImage[0].buffer);
        citizenshipImageUrl = `${backendBase}/uploads/policies/${farmerId}/${filename}`;
      }
    }
  }

  // Parse applicationDetails if sent as stringified JSON or default to req.body
  let details = {};
  if (req.body.applicationDetails) {
    try {
      details = typeof req.body.applicationDetails === "string"
        ? JSON.parse(req.body.applicationDetails)
        : req.body.applicationDetails;
    } catch (e) {
      details = {};
    }
  } else {
    details = req.body;
  }

  // Parse cropTypes if sent as a string or array
  let cropTypes = [];
  if (details.cropTypes) {
    if (Array.isArray(details.cropTypes)) {
      cropTypes = details.cropTypes;
    } else if (typeof details.cropTypes === "string") {
      cropTypes = details.cropTypes.split(",").map(c => c.trim()).filter(Boolean);
    }
  }

  // Create PolicyPurchase record
  const policyPurchase = await PolicyPurchase.create({
    farmerId,
    policyId,
    status: "pending",
    paymentStatus: "pending",
    applicationDetails: {
      farmSize: Number(details.farmSize || 0),
      cropTypes,
      livestockCount: details.livestockCount ? Number(details.livestockCount) : undefined,
      citizenshipNumber: details.citizenshipNumber || "N/A",
      wardNumber: details.wardNumber || "N/A",
      landOwnershipNo: details.landOwnershipNo || "N/A",
      municipalityName: details.municipalityName || "N/A",
      bankName: details.bankName || "N/A",
      bankAccountNo: details.bankAccountNo || "N/A",
      nomineeName: details.nomineeName || "N/A",
      nomineePhone: details.nomineePhone || "",
      nomineeEmail: details.nomineeEmail || "",
      lalpurjaImageUrl,
      citizenshipImageUrl
    }
  });

  // Calculate eSewa parameters
  const transactionUuid = `TXN-${policyPurchase._id}-${Date.now()}`;
  const premium = policy.premium;
  const productCode = process.env.ESEWA_PRODUCT_CODE || "EPAYTEST";
  const secretKey = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";

  const message = `total_amount=${premium},transaction_uuid=${transactionUuid},product_code=${productCode}`;
  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");

  // Save the transactionUuid to purchase record
  policyPurchase.transactionUuid = transactionUuid;
  await policyPurchase.save();

  const successUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/payment/success`;
  const failureUrl = `${process.env.FRONTEND_URL || "http://localhost:5173"}/payment/failure`;

  res.status(201).json(
    new ApiResponse(
      201,
      {
        purchaseId: policyPurchase._id,
        esewaParams: {
          amount: premium,
          tax_amount: 0,
          total_amount: premium,
          transaction_uuid: transactionUuid,
          product_code: productCode,
          product_service_charge: 0,
          product_delivery_charge: 0,
          success_url: successUrl,
          failure_url: failureUrl,
          signed_field_names: "total_amount,transaction_uuid,product_code",
          signature: signature
        },
        esewaUrl: process.env.ESEWA_TEST_MODE === "true"
          ? (process.env.ESEWA_SANDBOX_API_URL || "https://rc-epay.esewa.com.np/api/epay/main/v2/form")
          : (process.env.ESEWA_API_URL || "https://epay.esewa.com.np/api/epay/main/v2/form")
      },
      "Policy purchase initiated successfully"
    )
  );
});

// Farmer fetches all purchased policies
export const getMyPurchasedPolicies = asyncHandler(async (req, res) => {
  const farmerId = req.user._id;

  const purchases = await PolicyPurchase.find({ farmerId })
    .populate({
      path: "policyId",
      populate: { path: "insuranceCompanyId", select: "name companyName email photo" }
    })
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, purchases, "Purchased policies retrieved successfully")
  );
});

// Toggle policy active status
export const togglePolicyStatus = asyncHandler(async (req, res) => {
  const { policyId } = req.params;

  const policy = await Policy.findById(policyId);
  if (!policy) {
    throw new ApiError(404, "Policy not found");
  }

  policy.isActive = !policy.isActive;
  await policy.save();

  res.status(200).json(
    new ApiResponse(
      200,
      policy,
      `Policy ${policy.isActive ? "activated" : "deactivated"} successfully`
    )
  );
});

// Update policy
export const updatePolicy = asyncHandler(async (req, res) => {
  const { policyId } = req.params;
  const policy = await Policy.findById(policyId);

  if (!policy) {
    throw new ApiError(404, "Policy not found");
  }

  const updates = {
    ...parsePolicyPayload({
      ...policy.toObject(),
      insuranceCompanyId: String(policy.insuranceCompanyId),
      ...req.body,
    }),
  };

  if (typeof req.body.isActive === "boolean") {
    updates.isActive = req.body.isActive;
  }

  const insuranceCompany = await User.findById(updates.insuranceCompanyId);
  if (!insuranceCompany || insuranceCompany.role !== "insurance_company") {
    throw new ApiError(400, "Invalid insurance company ID");
  }

  const updatedPolicy = await Policy.findByIdAndUpdate(policyId, updates, {
    new: true,
    runValidators: true,
  }).populate("insuranceCompanyId", "name companyName");

  res.status(200).json(
    new ApiResponse(200, updatedPolicy, "Policy updated successfully")
  );
});

// Delete policy
export const deletePolicy = asyncHandler(async (req, res) => {
  const { policyId } = req.params;

  const policy = await Policy.findByIdAndDelete(policyId);

  if (!policy) {
    throw new ApiError(404, "Policy not found");
  }

  res.status(200).json(
    new ApiResponse(200, null, "Policy deleted successfully")
  );
});

// Verify eSewa Payment
export const verifyPayment = asyncHandler(async (req, res) => {
  const { data } = req.body;
  if (!data) {
    throw new ApiError(400, "Payment data payload is required");
  }

  let decodedData;
  try {
    const decodedString = Buffer.from(data, "base64").toString("utf-8");
    decodedData = JSON.parse(decodedString);
  } catch (error) {
    throw new ApiError(400, "Invalid base64 encoded data payload");
  }

  const { transaction_code, status, total_amount, transaction_uuid, product_code, signed_field_names, signature } = decodedData;

  // Recreate message for signature validation
  const signedFields = signed_field_names.split(",");
  const message = signedFields.map(field => `${field}=${decodedData[field]}`).join(",");
  const secretKey = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";

  const expectedSignature = crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");

  if (expectedSignature !== signature) {
    throw new ApiError(400, "Signature verification failed. Data has been altered.");
  }

  if (status !== "COMPLETE") {
    throw new ApiError(400, `Payment verification failed. Transaction status is ${status}`);
  }

  const purchase = await PolicyPurchase.findOne({ transactionUuid: transaction_uuid });
  if (!purchase) {
    throw new ApiError(404, "Policy purchase record not found for this transaction ID");
  }

  purchase.paymentStatus = "completed";
  purchase.esewaDetails = {
    transactionCode: transaction_code,
    totalAmount: total_amount,
    productCode: product_code,
    verifiedAt: new Date()
  };
  await purchase.save();

  res.status(200).json(
    new ApiResponse(200, purchase, "Payment verified successfully and policy is activated")
  );
});
