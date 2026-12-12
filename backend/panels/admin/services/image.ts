import { PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { s3 } from "../../../clients/s3";

export type ImageFolder = "products" | "categories" | "subcategories" | "collections" | "banners";

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadImage(file: Express.Multer.File, folder: ImageFolder) {
  const bucket = process.env.S3_BUCKET;
  const baseUrl = process.env.S3_PUBLIC_BASE_URL;

  if (!bucket || !baseUrl) {
    throw new Error("S3 configuration is missing");
  }

  const extension = extensions[file.mimetype];

  if (!extension) {
    throw new Error("Unsupported image format");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must not exceed 5 MB");
  }

  const key = `${folder}/${randomUUID()}.${extension}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    })
  );

  return {
    key,
    url: `${baseUrl.replace(/\/$/, "")}/${key}`,
  };
}

export const uploadProductImage = (file: Express.Multer.File) => uploadImage(file, "products");

export const uploadCategoryImage = (file: Express.Multer.File) => uploadImage(file, "categories");

export const uploadSubcategoryImage = (file: Express.Multer.File) => uploadImage(file, "subcategories");

export const uploadCollectionImage = (file: Express.Multer.File) => uploadImage(file, "collections");
