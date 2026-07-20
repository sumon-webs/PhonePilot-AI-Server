import { Collection, ObjectId } from "mongodb";
import { TMobile, PaginationParams, PaginationResponse } from "../types";

export class MobileService {
  private collection: Collection<TMobile>;

  constructor(collection: Collection<TMobile>) {
    this.collection = collection;
  }

  async getAllMobiles(params: PaginationParams) {
    const {
      search = "",
      minPrice,
      maxPrice,
      page = "1",
      limit = "8",
    } = params;

    const query: any = {};

    // Search by mobile title
    if (search) {
      query.title = {
        $regex: search,
        $options: "i",
      };
    }

    // Price filter
    if (minPrice || maxPrice) {
      query.price = {};

      if (minPrice) {
        query.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        query.price.$lte = Number(maxPrice);
      }
    }

    const currentPage = Number(page);
    const perPage = Number(limit);
    const skip = (currentPage - 1) * perPage;

    const result = await this.collection
      .find(query)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(perPage)
      .toArray();

    const total = await this.collection.countDocuments(query);

    const pagination: PaginationResponse = {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    };

    return { data: result, pagination };
  }

  async getMobileById(id: string) {
    const mobile = await this.collection.findOne({
      _id: new ObjectId(id),
    });

    return mobile;
  }

  async getMobilesByUserId(userId: string, params: PaginationParams) {
    const { page = "1", limit = "8" } = params;

    const currentPage = Number(page);
    const perPage = Number(limit);
    const skip = (currentPage - 1) * perPage;

    const query = { userId };

    const result = await this.collection
      .find(query)
      .sort({ _id: -1 })
      .skip(skip)
      .limit(perPage)
      .toArray();

    const total = await this.collection.countDocuments(query);

    const pagination: PaginationResponse = {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    };

    return { data: result, pagination };
  }

  async getMobileByUserIdAndId(userId: string, id: string) {
    const mobile = await this.collection.findOne({
      _id: new ObjectId(id),
      userId,
    });

    return mobile;
  }

  async createMobile(mobile: Omit<TMobile, "_id">) {
    const result = await this.collection.insertOne({
      ...mobile,
      createdAt: new Date(),
    });

    return result;
  }

  async deleteMobile(userId: string, id: string) {
    const result = await this.collection.deleteOne({
      _id: new ObjectId(id),
      userId,
    });

    return result;
  }
}
