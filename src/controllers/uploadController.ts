import { Request, Response } from "express";
import path from "path";

export const handleUpload = async (req: Request, res: Response) => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const attachments = files.map((file) => ({
      name: file.originalname,
      url: `${baseUrl}/uploads/${file.filename}`,
      type: file.mimetype,
      size: file.size,
    }));

    res.status(201).json({
      success: true,
      message: "Files uploaded successfully",
      data: attachments,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload files",
      errors: [{ field: "attachments", message: "Internal server error" }],
    });
  }
};
