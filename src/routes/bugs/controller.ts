import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as bugReportService from "./service";

export const createBugReport = catchAsyncError(async (req: Request | any, res: Response) => {
  const bugReportData = {
    ...req.body,
    user: req.user._id,
  };
  
  const bugReport = await bugReportService.createBugReportService(bugReportData);
  ApiResponse.success(res, { bugReport }, "Bug report submitted successfully");
});

export const getAllBugReports = catchAsyncError(async (req: Request, res: Response) => {
  const data = await bugReportService.getBugReportsService({}, req.query);
  ApiResponse.success(res, data, "Bug reports fetched successfully");
});

export const getUserBugReports = catchAsyncError(async (req: Request | any, res: Response) => {
  const data = await bugReportService.getUserBugReportsService(req.user._id as string, req.query);
  ApiResponse.success(res, data, "Your bug reports fetched successfully");
});

export const getBugReportById = catchAsyncError(async (req: Request, res: Response) => {
  const bugReport = await bugReportService.getBugReportByIdService(req.params.id);
  ApiResponse.success(res, { bugReport }, "Bug report fetched successfully");
});

export const updateBugReport = catchAsyncError(async (req: Request | any, res: Response) => {
  const bugReport = await bugReportService.updateBugReportService(req.params.id, req.body);
  ApiResponse.success(res, { bugReport }, "Bug report updated successfully");
});

export const updateBugReportStatus = catchAsyncError(async (req: Request, res: Response) => {
  const { status, adminNotes } = req.body;
  const bugReport = await bugReportService.updateBugReportStatusService(
    req.params.id,
    status,
    adminNotes
  );
  ApiResponse.success(res, { bugReport }, "Bug report status updated successfully");
});

export const deleteBugReport = catchAsyncError(async (req: Request | any, res: Response) => {
  const bugReport = await bugReportService.deleteBugReportService(
    req.params.id,
    req.user._id as string
  );
  ApiResponse.success(res, { bugReport }, "Bug report deleted successfully");
});

export const getBugReportStats = catchAsyncError(async (req: Request, res: Response) => {
  const stats = await bugReportService.getBugReportStatsService();
  ApiResponse.success(res, stats, "Bug report statistics fetched successfully");
}); 