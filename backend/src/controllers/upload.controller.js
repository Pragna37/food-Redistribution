import { Readable } from "stream";
import { v4 as uuidv4 } from "uuid";
import cloudinary, { configureCloudinary } from "../config/cloudinary.js";
import FoodImage from "../models/FoodImage.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const uploadBuffer = (buffer, publicId) => new Promise((resolve, reject) => {
  configureCloudinary();
  const stream = cloudinary.uploader.upload_stream({
    folder: process.env.CLOUDINARY_FOLDER || "food-redistribution",
    public_id: publicId,
    resource_type: "image"
  }, (error, result) => error ? reject(error) : resolve(result));
  Readable.from(buffer).pipe(stream);
});

export const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new ApiError(400, "Upload at least one image");
  const images = await Promise.all(req.files.map(async (file) => {
    const uuid = uuidv4();
    const result = await uploadBuffer(file.buffer, uuid);
    const record = await FoodImage.create({
      uuid,
      donorId: req.user._id,
      foodName: req.body.foodName || "",
      url: result.secure_url,
      publicId: result.public_id
    });
    return { uuid: record.uuid, url: record.url, publicId: record.publicId };
  }));
  res.status(201).json({ images });
});
