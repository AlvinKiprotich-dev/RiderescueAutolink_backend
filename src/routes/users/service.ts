import User from "./model";
import { IUser, UserRoles } from "./type";
import { ApiError } from "../../utils/api.errors";
import { ApiFeatures } from "../../utils/api.features";

/**
 * Create a new user
 */
export const createUserService = async (userData: Partial<IUser>): Promise<IUser> => {
  const user = await User.create(userData);
  return user;
};

/**
 * Get all users with pagination and filters
 */
export const getAllUsersService = async ({
  filter = {},
  query = {},
  populate = [],
  select = [],
}: {
  filter: any;
  query: any;
  populate: any[];
  select: string[];
}): Promise<any> => {
  const apiFeatures = new ApiFeatures(User.find(filter).select(select).populate(populate).lean(), query)
    .filteration()
    .sort()
    .fields()
    .search()
    .pagination();

  const users = await apiFeatures.getPaginatedData<IUser>("users");
  return users;
};

/**
 * Get user by ID
 */
export const getUserByIdService = async (id: string): Promise<IUser> => {
  const user = await User.findById(id).lean();
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user as IUser;
};

/**
 * Update user
 */
export const updateUserService = async (id: string, updateData: Partial<IUser>): Promise<IUser> => {
  const user = await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user.toObject();
};

/**
 * Delete user
 */
export const deleteUserService = async (id: string): Promise<IUser> => {
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user.toObject();
};

/**
 * Get user by email
 */
export const getUserByEmailService = async (email: string) => {
  const user = await User.findOne({ email }).lean();
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user.toObject();
};

/**
 * Add user role
 */
export const addUserRoleService = async (id: string, role: UserRoles) => {
  const user = await User.findByIdAndUpdate(id, { $push: { roles: role } }, { new: true });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user.toObject();
};