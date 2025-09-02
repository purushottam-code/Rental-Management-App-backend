import { Request, Response } from "express";
import Rental from "../models/Rental";
import {
  ICreateRentalRequest,
  IUpdateRentalRequest,
} from "../models/interfaces/IRental";

// Extend Request to include user data from auth middleware
interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
  };
}

interface QueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  orderStatus?: string;
  rentalStatus?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const createRental = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      customerCompany,
      customerPIC,
      handoverPerson,
      contactPhone,
      startDate,
      endDate,
      items,
      attachments = [],
    }: ICreateRentalRequest = req.body;
    const userId = req.user!.userId;

    // Calculate rental period
    const calculateRentalPeriod = (start: string, end: string): number => {
      const startTime = new Date(start).getTime();
      const endTime = new Date(end).getTime();
      return Math.ceil((endTime - startTime) / (1000 * 3600 * 24));
    };

    // Determine next position (append to bottom by position)
    const maxPositionDoc = await Rental.findOne({ userId })
      .sort({ position: -1 })
      .select("position")
      .lean();

    // Handle case where no rentals exist yet - start from 0
    const nextPosition =
      maxPositionDoc && maxPositionDoc.position !== undefined
        ? Number(maxPositionDoc.position) + 1
        : 0;

    // Create rentals for each item
    const rentals = await Promise.all(
      items.map(async (item) => {
        const rental = new Rental({
          userId,
          customerCompany,
          customerPIC,
          handoverPerson,
          contactPhone,
          rentalCategory: item.category,
          rentalItem: item.item,
          quantity: item.quantity,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          rentalPeriod: calculateRentalPeriod(startDate, endDate),
          orderStatus: "Order received",
          rentalStatus: "Todo",
          position: nextPosition,
          attachments,
        });

        return await rental.save();
      })
    );

    res.status(201).json({
      success: true,
      message: `${rentals.length} rental${
        rentals.length > 1 ? "s" : ""
      } created successfully`,
      data: rentals,
    });
  } catch (error) {
    console.error("Create rental error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create rental",
      errors: [{ field: "general", message: "Internal server error" }],
    });
  }
};

export const getRentals = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;
    const {
      page = 1,
      limit = 10,
      search,
      category,
      orderStatus,
      rentalStatus,
      sortBy = "orderDate",
      sortOrder = "desc",
    }: QueryOptions = req.query;

    // Build filter query
    const filter: any = { userId, isArchived: { $ne: true } };

    // Search across multiple fields (all visible columns)
    if (search) {
      const like = { $regex: search, $options: "i" };
      filter.$or = [
        { customerCompany: like },
        { customerPIC: like },
        { handoverPerson: like },
        { contactPhone: like },
        { rentalCategory: like },
        { rentalItem: like },
        { orderStatus: like },
        { rentalStatus: like },
        { period: like },
      ];
    }

    // Archived filter (optional)
    if (
      (req.query as any).archived === "true" ||
      (req.query as any).archived === true
    ) {
      filter.isArchived = true;
    }

    // Category filter
    if (category) {
      filter.rentalCategory = category;
    }

    // Status filters
    if (orderStatus) {
      filter.orderStatus = orderStatus;
    }

    if (rentalStatus) {
      filter.rentalStatus = rentalStatus;
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);

    // Sort configuration
    const sortConfig: any = {};
    sortConfig[sortBy as string] = sortOrder === "asc" ? 1 : -1;

    // Execute query
    const [rentals, total] = await Promise.all([
      Rental.find(filter)
        .sort(sortConfig)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Rental.countDocuments(filter),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / Number(limit));
    const hasNextPage = Number(page) < totalPages;
    const hasPrevPage = Number(page) > 1;

    res.status(200).json({
      success: true,
      message: "Rentals retrieved successfully",
      data: {
        rentals,
        pagination: {
          currentPage: Number(page),
          totalPages,
          totalRentals: total,
          hasNextPage,
          hasPrevPage,
          limit: Number(limit),
        },
      },
    });
  } catch (error) {
    console.error("Get rentals error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve rentals",
      errors: [{ field: "general", message: "Internal server error" }],
    });
  }
};

export const getRentalById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const rental = await Rental.findOne({
      _id: id,
      userId,
      isArchived: { $ne: true },
    });

    if (!rental) {
      res.status(404).json({
        success: false,
        message: "Rental not found",
        errors: [
          { field: "id", message: "Rental does not exist or access denied" },
        ],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Rental retrieved successfully",
      data: rental,
    });
  } catch (error) {
    console.error("Get rental by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve rental",
      errors: [{ field: "general", message: "Internal server error" }],
    });
  }
};

export const updateRental = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;
    const updateData: IUpdateRentalRequest = req.body;

    // Remove undefined values
    Object.keys(updateData).forEach((key) => {
      if (updateData[key as keyof IUpdateRentalRequest] === undefined) {
        delete updateData[key as keyof IUpdateRentalRequest];
      }
    });

    // If dates are being updated, recalculate rental period
    if (updateData.startDate || updateData.endDate) {
      const rental = await Rental.findOne({ _id: id, userId });
      if (!rental) {
        res.status(404).json({
          success: false,
          message: "Rental not found",
          errors: [
            { field: "id", message: "Rental does not exist or access denied" },
          ],
        });
        return;
      }

      const startDate = updateData.startDate
        ? new Date(updateData.startDate)
        : rental.startDate;
      const endDate = updateData.endDate
        ? new Date(updateData.endDate)
        : rental.endDate;

      const timeDiff = endDate.getTime() - startDate.getTime();
      (updateData as any).rentalPeriod = Math.ceil(
        timeDiff / (1000 * 3600 * 24)
      );
    }

    const updatedRental = await Rental.findOneAndUpdate(
      { _id: id, userId, isArchived: { $ne: true } },
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedRental) {
      res.status(404).json({
        success: false,
        message: "Rental not found",
        errors: [
          { field: "id", message: "Rental does not exist or access denied" },
        ],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Rental updated successfully",
      data: updatedRental,
    });
  } catch (error) {
    console.error("Update rental error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update rental",
      errors: [{ field: "general", message: "Internal server error" }],
    });
  }
};

export const deleteRental = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const archivedRental = await Rental.findOneAndUpdate(
      { _id: id, userId, isArchived: { $ne: true } },
      { $set: { isArchived: true } },
      { new: true }
    );

    if (!archivedRental) {
      res.status(404).json({
        success: false,
        message: "Rental not found",
        errors: [
          { field: "id", message: "Rental does not exist or access denied" },
        ],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Rental archived successfully",
      data: archivedRental,
    });
  } catch (error) {
    console.error("Delete rental error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete rental",
      errors: [{ field: "general", message: "Internal server error" }],
    });
  }
};

export const getRentalStats = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user!.userId;

    const [totalRentals, statusStats, categoryStats] = await Promise.all([
      Rental.countDocuments({ userId, isArchived: { $ne: true } }),
      Rental.aggregate([
        { $match: { userId: userId, isArchived: { $ne: true } } },
        { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
      ]),
      Rental.aggregate([
        { $match: { userId: userId, isArchived: { $ne: true } } },
        { $group: { _id: "$rentalCategory", count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      message: "Rental statistics retrieved successfully",
      data: {
        totalRentals,
        statusStats,
        categoryStats,
      },
    });
  } catch (error) {
    console.error("Get rental stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve rental statistics",
      errors: [{ field: "general", message: "Internal server error" }],
    });
  }
};
