import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import { uploadImage } from "../middleware/image";
import * as imageService from "../services/image";
import type { ImageFolder } from "../services/image";

export function imageUploadHandler(folder: ImageFolder) {
  return [
    (req: Request, res: Response, next: NextFunction) => {
      uploadImage.single("image")(req, res, (error) => {
        if (error) {
          const message =
            error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
              ? "Image must not exceed 5 MB"
              : error instanceof Error
                ? error.message
                : "Invalid upload";

          res.status(400).json({ message });
          return;
        }

        next();
      });
    },

    async (req: Request, res: Response) => {
      if (!req.file) {
        res.status(400).json({
          message: "Image is required",
        });
        return;
      }

      try {
        const image = await imageService.uploadImage(req.file, folder);

        res.status(201).json(image);
      } catch (error) {
        console.error(`${folder} image upload error:`, error);

        res.status(500).json({
          message: "Failed to upload image",
        });
      }
    },
  ];
}
