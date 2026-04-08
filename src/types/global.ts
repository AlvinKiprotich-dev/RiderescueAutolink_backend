import Joi from "joi";
import { IUser } from "../routes/users/type";

export enum ENodeEnv {
  DEVELOPMENT = "development",
  PRODUCTION = "production",
}

export interface UserRequest extends Request {
  path: any;
  baseUrl: any;
  user: IUser;
  body: any;
  params: any;
  query: any;
  cookies?: { token?: string } | { [key: string]: any };
  headers: any | { [key: string]: any };
}

// validate mongoose id schema using joi
export const idSchema = Joi.object({
  id: Joi.string().regex(/^[0-9a-fA-F]{24}$/),
}).unknown(true);
