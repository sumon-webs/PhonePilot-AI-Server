"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MobileService = void 0;
const mongodb_1 = require("mongodb");
class MobileService {
    collection;
    constructor(collection) {
        this.collection = collection;
    }
    async getAllMobiles(params) {
        const { search = "", minPrice, maxPrice, page = "1", limit = "8", } = params;
        const query = {};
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
        const pagination = {
            total,
            page: currentPage,
            limit: perPage,
            totalPages: Math.ceil(total / perPage),
        };
        return { data: result, pagination };
    }
    async getMobileById(id) {
        const mobile = await this.collection.findOne({
            _id: new mongodb_1.ObjectId(id),
        });
        return mobile;
    }
    async getMobilesByUserId(userId, params) {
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
        const pagination = {
            total,
            page: currentPage,
            limit: perPage,
            totalPages: Math.ceil(total / perPage),
        };
        return { data: result, pagination };
    }
    async getMobileByUserIdAndId(userId, id) {
        const mobile = await this.collection.findOne({
            _id: new mongodb_1.ObjectId(id),
            userId,
        });
        return mobile;
    }
    async createMobile(mobile) {
        const result = await this.collection.insertOne({
            ...mobile,
            createdAt: new Date(),
        });
        return result;
    }
    async deleteMobile(userId, id) {
        const result = await this.collection.deleteOne({
            _id: new mongodb_1.ObjectId(id),
            userId,
        });
        return result;
    }
}
exports.MobileService = MobileService;
