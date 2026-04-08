import { Query, SortOrder } from "mongoose";

// Define the structure of the query string
interface QueryString {
  page?: number;
  sort?: string;
  fields?: string;
  keyword?: string;
  limit?: number;
  skip?: number;
  from?: string;
  to?: string;
  order?: "asc" | "desc";
  latitude?: string;
  longitude?: string;
  radius?: string;
  [key: string]: any;
}

export interface IPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface IFilter {
  field: string;
  value: any;
  operator: "eq" | "gt" | "lt" | "gte" | "lte" | "contains" | "in" | "nin";
}

export interface IResponseOptions {
  pagination?: IPagination;
  filters?: IFilter[];
  sort?: {
    field: string;
    order: "asc" | "desc";
  };
  metadata?: Record<string, any>;
}

// Common search fields across different entities
const COMMON_SEARCH_FIELDS = [
  "title",
  "name",
  "email",
  "phone",
  "description",
  "status",
  "type",
  "category",
  "location",
  "tags",
  "address",
  "city",
  "state",
  "country",
  "zip",
];

// type paginated data
export type PaginatedData<T> = {
  pagination: IPagination;
  filters: { [key: string]: any };
  sort: {
    field: string;
    order: "asc" | "desc";
  };
  [key: string]: T[] | IPagination | { [key: string]: any } | { field: string; order: "asc" | "desc" };
};

const PAGE_LIMIT = 10; // Default number of items per page
const MAX_PAGE_LIMIT = 100; // Maximum number of items per page
const SORT_DEFAULT: [string, SortOrder][] = [["createdAt", -1]]; // Default sorting by createdAt in descending order
const EXCLUDED_QUERY_PARAMS = [
  "page",
  "sort",
  "fields",
  "keyword",
  "limit",
  "skip",
  "from",
  "to",
  "order",
  "latitude",
  "longitude",
  "radius",
]; // Query parameters to exclude from filtering

/**
 * ApiFeatures class to provide a set of query helpers for pagination, filtering, sorting, searching, and field selection
 * that are used with Mongoose queries.
 *
 * It allows to apply common query operations on a Mongoose query, making it reusable for different endpoints.
 */
export class ApiFeatures {
  // Mongoose query object that will be modified
  public mongooseQuery: Query<any, any>;

  // Query string from the request
  private queryString: QueryString;

  // Custom max limit override
  private customMaxLimit?: number;

  // Store original filter values
  private originalFilters: { [key: string]: any } = {};

  /**
   * Constructor to initialize the Mongoose query and query string.
   *
   * @param mongooseQuery - The Mongoose query object to modify.
   * @param queryString - The query string from the request containing query parameters like pagination, sorting, etc.
   */
  constructor(mongooseQuery: Query<any, any>, queryString: QueryString) {
    this.mongooseQuery = mongooseQuery;
    this.queryString = queryString;
  }

  /**
   * Sets a custom maximum limit for pagination.
   * This will override the default MAX_PAGE_LIMIT.
   *
   * @param limit - The new maximum limit
   * @returns The current instance of ApiFeatures to allow method chaining.
   */
  setMaxLimit(limit: number): this {
    if (limit > 0) {
      this.customMaxLimit = limit;
    }
    return this;
  }

  /**
   * Retrieves the page number from the query string.
   * Ensures the page number is a positive integer.
   *
   * @returns The page number from the query string, or 1 if not provided or invalid.
   */
  getPageNumber(): number {
    const pageParam = this.queryString.page;
    if (!pageParam) return 1;

    const page = parseInt(pageParam as unknown as string, 10);
    return isNaN(page) || page < 1 ? 1 : page;
  }

  /**
   * Applies pagination to the Mongoose query.
   * Supports both page-based and skip-based pagination.
   * Handles user-provided limits with a maximum of 100 items per page (or custom max limit if set).
   *
   * @returns The current instance of ApiFeatures to allow method chaining.
   */
  pagination(): this {
    const page = this.getPageNumber();

    // Calculate and store limit before deleting it
    const maxLimit = this.customMaxLimit || MAX_PAGE_LIMIT;
    const requestedLimit = parseInt(this.queryString.limit as unknown as string, 10) || PAGE_LIMIT;

    // If customMaxLimit is set, allow exceeding MAX_PAGE_LIMIT
    const limit = this.customMaxLimit
      ? Math.min(Math.max(1, requestedLimit), maxLimit)
      : Math.min(Math.max(1, requestedLimit), MAX_PAGE_LIMIT);

    // Calculate skip based on page and limit
    const skip = (page - 1) * limit;

    this.mongooseQuery.skip(skip).limit(limit);

    // Store the calculated limit in the queryString for later use
    this.queryString._calculatedLimit = limit;

    // Cleanup processed params
    delete this.queryString.skip;
    delete this.queryString.limit;

    return this;
  }

  /**
   * Helper function to parse numerical values from strings
   * @param value - The value to parse
   * @returns The parsed value (number if possible, otherwise original value)
   */
  private parseNumericalValue(value: any): any {
    if (typeof value === "string") {
      // Try to parse as integer first if it looks like an integer
      if (/^-?\d+$/.test(value.trim())) {
        const int = parseInt(value, 10);
        if (!isNaN(int)) {
          return int;
        }
      }
      
      // Try to parse as float if it's a valid numerical string
      const num = Number(value);
      if (!isNaN(num) && value.trim() !== "") {
        return num;
      }
    }
    return value;
  }

  /**
   * Helper function to convert flat object with bracket notation to nested object
   * @param obj - The flat object to convert
   * @returns The nested object
   */
  private convertToNestedObject(obj: { [key: string]: any }): { [key: string]: any } {
    const result: { [key: string]: any } = {};

    for (const [key, value] of Object.entries(obj)) {
      // Check if the key contains bracket notation
      const match = key.match(/^([^\[]+)(?:\[([^\]]+)\])?$/);
      if (match) {
        const [, parentKey, childKey] = match;
        if (childKey) {
          // This is a nested property
          if (!result[parentKey]) {
            result[parentKey] = {};
          }
          result[parentKey][childKey] = this.parseNumericalValue(value);
        } else {
          // This is a regular property
          result[key] = this.parseNumericalValue(value);
        }
      } else {
        // No bracket notation, treat as regular property
        result[key] = this.parseNumericalValue(value);
      }
    }

    return result;
  }

  /**
   * Applies filtering to the Mongoose query.
   * Supports standard MongoDB operators and date ranges.
   *
   * @returns The current instance of ApiFeatures to allow method chaining.
   */
  filteration(): this {
    let filterObj: { [key: string]: any } = { ...this.queryString };

    // Get existing filter from the Mongoose query and merge with query string filters
    const existingFilter = this.mongooseQuery.getFilter();
    if (Object.keys(existingFilter).length > 0) {
      this.originalFilters = { ...existingFilter, ...filterObj };
    } else {
      this.originalFilters = { ...filterObj };
    }

    // Exclude non-filtering parameters from the query object only
    EXCLUDED_QUERY_PARAMS.forEach((param) => {
      delete filterObj[param];
    });

    // Handle date range filtering
    if (filterObj.from || filterObj.to) {
      const dateFilter: { createdAt?: any } = {};

      if (filterObj.from) {
        try {
          const fromDate = new Date(decodeURIComponent(filterObj.from as string));
          if (!isNaN(fromDate.getTime())) {
            fromDate.setHours(0, 0, 0, 0);
            dateFilter.createdAt = { $gte: fromDate };
          }
        } catch (error) {
          console.error(`Error parsing 'from' date: ${filterObj.from}`, error);
        }
      }

      if (filterObj.to) {
        try {
          const toDate = new Date(decodeURIComponent(filterObj.to as string));
          if (!isNaN(toDate.getTime())) {
            toDate.setHours(23, 59, 59, 999);
            if (!dateFilter.createdAt) {
              dateFilter.createdAt = {};
            }
            dateFilter.createdAt.$lte = toDate;
          }
        } catch (error) {
          console.error(`Error parsing 'to' date: ${filterObj.to}`, error);
        }
      }

      filterObj = { ...filterObj, ...dateFilter };
      delete filterObj.from;
      delete filterObj.to;
    }

    // Convert flat object with bracket notation to nested object and parse numerical values
    filterObj = this.convertToNestedObject(filterObj);

    // Pre-process array fields and comma-separated values
    for (const [key, value] of Object.entries(filterObj)) {
      // Check if the field is an array in the schema
      if (this.mongooseQuery.model.schema.paths[key]?.instance === "Array") {
        // If the value is a string and contains commas, split it into an array
        if (typeof value === "string" && value.includes(",")) {
          filterObj[key] = value.split(",").map((item) => this.parseNumericalValue(item.trim()));
        }
      } else {
        // For non-array fields, if the value is a string with commas, treat it as an array for $in query
        if (typeof value === "string" && value.includes(",")) {
          const values = value.split(",").map((item) => this.parseNumericalValue(item.trim()));
          filterObj[key] = { $in: values };
        }
      }
    }

    // Convert MongoDB operators and make string values case-insensitive
    let stringifiedFilterObj = JSON.stringify(filterObj);
    stringifiedFilterObj = stringifiedFilterObj.replace(
      /\b(gt|gte|lt|lte|in|nin|eq|ne)\b/g,
      (match) => `$${match}`
    );

    // Parse the filter object
    filterObj = JSON.parse(stringifiedFilterObj);

    // Make string values case-insensitive and handle array fields
    const makeCaseInsensitive = (obj: any, fieldName?: string): any => {
      // Skip case-insensitive transformation for ObjectId fields
      if (fieldName && this.mongooseQuery.model.schema.paths[fieldName]?.instance === "ObjectId") {
        return obj;
      }

      // Handle array fields
      if (fieldName && this.mongooseQuery.model.schema.paths[fieldName]?.instance === "Array") {
        if (typeof obj === "string") {
          // For single string value in array field
          return { $in: [new RegExp(obj, "i")] };
        }
        if (Array.isArray(obj)) {
          // For array of values, match any of them
          const regexArray = obj.map((item) => {
            if (typeof item === "string") {
              return new RegExp(item, "i");
            }
            return item;
          });
          return { $in: regexArray };
        }
        return obj;
      }

      // Handle $in operator for non-array fields
      if (obj && typeof obj === "object" && "$in" in obj) {
        const regexArray = obj.$in.map((item: any) => {
          if (typeof item === "string") {
            return new RegExp(item, "i");
          }
          return item;
        });
        return { $in: regexArray };
      }

      // Handle regular string values
      if (typeof obj === "string") {
        return { $regex: obj, $options: "i" };
      }

      // Handle arrays of values
      if (Array.isArray(obj)) {
        return obj.map((item) => makeCaseInsensitive(item));
      }

      // Handle nested objects
      if (obj && typeof obj === "object") {
        const result: any = {};
        for (const [key, value] of Object.entries(obj)) {
          // Skip MongoDB operators
          if (key.startsWith("$")) {
            result[key] = value;
          } else {
            result[key] = makeCaseInsensitive(value, key);
          }
        }
        return result;
      }

      return obj;
    };

    // Apply case-insensitive transformation
    filterObj = makeCaseInsensitive(filterObj);

    this.mongooseQuery.find(filterObj);
    return this;
  }

  /**
   * Applies sorting to the Mongoose query.
   * Supports standard URL search parameters for sorting.
   *
   * Examples:
   * - ?sort=name&order=asc
   * - ?sort=createdAt&order=desc
   * - ?sort=price,-createdAt (multiple fields with direction)
   *
   * @returns The current instance of ApiFeatures to allow method chaining.
   */
  sort(): this {
    try {
      // Handle multiple sort fields with direction prefixes
      if (this.queryString.sort) {
        const sortFields = this.queryString.sort.split(",");
        const sortObj: { [key: string]: SortOrder } = {};

        for (const field of sortFields) {
          // Check if field starts with - for descending order
          const isDesc = field.startsWith("-");
          const cleanField = isDesc ? field.substring(1) : field;

          // Validate if the field exists in the schema
          if (this.mongooseQuery.model.schema.paths[cleanField]) {
            sortObj[cleanField] = isDesc ? -1 : 1;
          } else {
            console.warn(`Invalid sort field: ${cleanField}`);
          }
        }

        // Only apply sort if we have valid fields
        if (Object.keys(sortObj).length > 0) {
          this.mongooseQuery.sort(sortObj);
          return this;
        }
      }

      // Handle single field sort with order parameter
      if (this.queryString.order && this.queryString.sort) {
        const order = this.queryString.order.toLowerCase() === "desc" ? -1 : 1;
        const sortField = this.queryString.sort;

        // Validate if the field exists in the schema
        if (this.mongooseQuery.model.schema.paths[sortField]) {
          this.mongooseQuery.sort({ [sortField]: order });
          return this;
        } else {
          console.warn(`Invalid sort field: ${sortField}`);
        }
      }

      // Default sort only if no valid sort parameters were provided
      this.mongooseQuery.sort({ [SORT_DEFAULT[0][0]]: SORT_DEFAULT[0][1] });
    } catch (error) {
      console.error("Error applying sorting:", error);
      // Fallback to default sort only on error
      this.mongooseQuery.sort({ [SORT_DEFAULT[0][0]]: SORT_DEFAULT[0][1] });
    }

    return this;
  }

  /**
   * Applies search functionality to the Mongoose query.
   * Searches across common fields using case-insensitive regex.
   *
   * @returns The current instance of ApiFeatures to allow method chaining.
   */
  search(): this {
    if (this.queryString.keyword) {
      const searchRegex = new RegExp(this.queryString.keyword, "i");
      const searchFields = COMMON_SEARCH_FIELDS.filter(
        (field) => this.mongooseQuery.model.schema.paths[field]
      );

      if (searchFields.length > 0) {
        const searchQuery = searchFields.map((field) => ({
          [field]: searchRegex,
        }));
        this.mongooseQuery.find({ $or: searchQuery });
      }
    }
    return this;
  }

  /**
   * Applies field selection to the Mongoose query.
   * Supports both inclusion and exclusion of fields.
   *
   * Examples:
   * - ?fields=name,price,description (include only these fields)
   * - ?fields=-createdAt,-updatedAt,-__v (exclude these fields)
   * - ?fields=name,price,-createdAt,-__v (include name and price, exclude createdAt and __v)
   *
   * @returns The current instance of ApiFeatures to allow method chaining.
   */
  fields(): this {
    if (this.queryString.fields) {
      const fields = this.queryString.fields
        .split(",")
        .map((field) => {
          // Check if field starts with - for exclusion
          const isExcluded = field.startsWith("-");
          const cleanField = isExcluded ? field.substring(1) : field;

          // Validate if the field exists in the schema
          if (!this.mongooseQuery.model.schema.paths[cleanField]) {
            console.warn(`Invalid field: ${cleanField}`);
            return null;
          }

          return isExcluded ? `-${cleanField}` : cleanField;
        })
        .filter(Boolean)
        .join(" ");

      if (fields) {
        this.mongooseQuery.select(fields);
      }
    }
    return this;
  }

  /**
   * Applies geospatial filtering using MongoDB's 2dsphere index.
   * Extracts location parameters from query string and applies geospatial filtering if all required parameters are present.
   * Required parameters: latitude, longitude, radius
   * Removes these parameters from query string after processing to prevent interference with other queries.
   * 
   * @returns The current instance of ApiFeatures to allow method chaining
   */
  geospatial(): this {
    const { latitude, longitude, radius } = this.queryString;

    // Check if all required parameters are present
    if (!latitude || !longitude || !radius) {
      return this;
    }

    // Parse and validate parameters
    const lat = parseFloat(latitude as string);
    const lng = parseFloat(longitude as string);
    const radiusKm = parseFloat(radius as string);

    // Validate parsed values
    if (isNaN(lat) || isNaN(lng) || isNaN(radiusKm) || 
        lat < -90 || lat > 90 || 
        lng < -180 || lng > 180 || 
        radiusKm <= 0) {
      console.warn('Invalid geospatial parameters');
      return this;
    }

    // Convert radius from kilometers to meters
    const radiusMeters = radiusKm * 1000;

    // Build the geospatial query using $geoWithin
    const geoQuery = {
      geoLocation: {
        $geoWithin: {
          $centerSphere: [
            [lng, lat],
            radiusMeters / 6378100 // Convert meters to radians (Earth's radius is 6378100 meters)
          ]
        }
      }
    };

    // Apply the geospatial query
    this.mongooseQuery.find(geoQuery);

    // Store the geospatial filter in originalFilters
    this.originalFilters.geospatial = {
      latitude: lat,
      longitude: lng,
      radius: radiusKm
    };

    // Remove geospatial parameters from query string to prevent interference with other queries
    delete this.queryString.latitude;
    delete this.queryString.longitude;
    delete this.queryString.radius;

    return this;
  }

  /**
   * Executes the query and returns paginated results.
   * @param key - The key to use for the data array in the response (e.g., "customers", "orders")
   * @returns Paginated data with the specified key for the results array
   */
  async getPaginatedData<T>(key: string): Promise<PaginatedData<T>> {
    const page = this.getPageNumber();

    // Use the stored limit from pagination() or calculate it if not available
    const limit =
      this.queryString._calculatedLimit ||
      Math.min(
        Math.max(1, parseInt(this.queryString.limit as unknown as string, 10) || PAGE_LIMIT),
        MAX_PAGE_LIMIT
      );

    // Clone the query for count calculation
    const queryClone = this.mongooseQuery.model.find(this.mongooseQuery.getFilter());

    const [results, total] = await Promise.all([
      this.mongooseQuery.exec(),
      queryClone.countDocuments(),
    ]);

    // Calculate total pages based on the actual limit used
    const totalPages = Math.ceil(total / limit);

    // Convert originalFilters to object format, excluding system parameters
    const filters = Object.entries(this.originalFilters)
      .filter(([key, value]) => {
        // Exclude system parameters and empty values
        return !EXCLUDED_QUERY_PARAMS.includes(key) && 
               value !== undefined && 
               value !== null && 
               value !== '';
      })
      .reduce((acc, [key, value]) => {
        // Convert comma-separated strings back to arrays for display
        if (typeof value === "string" && value.includes(",")) {
          acc[key] = value.split(",").map(item => item.trim());
        } else {
          acc[key] = value;
        }
        return acc;
      }, {} as { [key: string]: any });

    return {
      [key]: results,
      pagination: {
        page,
        total,
        limit,
        totalPages,
      },
      filters,
      sort: this.mongooseQuery.getOptions().sort || {},
    };
  }
}