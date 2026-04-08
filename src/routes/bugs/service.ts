import BugReport from "./model";
import { IBugReport, BugStatus } from "./type";

export const createBugReportService = async (bugReportData: Partial<IBugReport>): Promise<IBugReport> => {
  const bugReport = new BugReport(bugReportData);
  return await bugReport.save();
};

export const getBugReportsService = async (filter: any, query: any) => {
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const sort = query.sort ? JSON.parse(query.sort as string) : { createdAt: -1 };

  const [bugReports, total] = await Promise.all([
    BugReport.find(filter)
      .populate("user", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    BugReport.countDocuments(filter),
  ]);

  return {
    bugReports,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getBugReportByIdService = async (id: string): Promise<IBugReport | null> => {
  return await BugReport.findById(id).populate("user", "name email").lean();
};

export const getUserBugReportsService = async (userId: string, query: any) => {
  return await getBugReportsService({ user: userId }, query);
};

export const updateBugReportService = async (
  id: string,
  updateData: Partial<IBugReport>
): Promise<IBugReport | null> => {
  return await BugReport.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate("user", "name email");
};

export const updateBugReportStatusService = async (
  id: string,
  status: BugStatus,
  adminNotes?: string
): Promise<IBugReport | null> => {
  const updateData: any = { status };
  
  if (status === BugStatus.RESOLVED) {
    updateData.resolvedAt = new Date();
  }
  
  if (adminNotes) {
    updateData.adminNotes = adminNotes;
  }

  return await BugReport.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate("user", "name email");
};

export const deleteBugReportService = async (id: string, userId: string): Promise<IBugReport | null> => {
  return await BugReport.findOneAndDelete({ _id: id, user: userId }) as unknown as IBugReport;
};

export const getBugReportStatsService = async () => {
  const stats = await BugReport.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  const total = await BugReport.countDocuments();
  
  return {
    stats: stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {} as Record<string, number>),
    total,
  };
}; 