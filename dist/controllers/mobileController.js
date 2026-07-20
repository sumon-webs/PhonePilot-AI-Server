"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MobileController = void 0;
class MobileController {
    mobileService;
    constructor(mobileService) {
        this.mobileService = mobileService;
    }
    getAllMobiles = async (req, res) => {
        try {
            const { data, pagination } = await this.mobileService.getAllMobiles(req.query);
            res.status(200).json({
                success: true,
                message: "Mobiles fetched successfully",
                data,
                pagination,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to fetch mobiles",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
    getMobileById = async (req, res) => {
        try {
            const { id } = req.params;
            const mobileId = Array.isArray(id) ? id[0] : id;
            const result = await this.mobileService.getMobileById(mobileId);
            if (!result) {
                return res.status(404).json({
                    success: false,
                    message: "Mobile not found",
                    data: null,
                });
            }
            res.status(200).json({
                success: true,
                message: "Mobile fetched successfully",
                data: result,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to fetch mobile",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
    getMobilesByUserId = async (req, res) => {
        try {
            const { userId } = req.params;
            const resolvedUserId = Array.isArray(userId) ? userId[0] : userId;
            const { data, pagination } = await this.mobileService.getMobilesByUserId(resolvedUserId, req.query);
            res.status(200).json({
                success: true,
                message: "My mobiles fetched successfully",
                data,
                pagination,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to fetch my mobiles",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
    getMobileByUserIdAndId = async (req, res) => {
        try {
            const { userId, id } = req.params;
            const resolvedUserId = Array.isArray(userId) ? userId[0] : userId;
            const mobileId = Array.isArray(id) ? id[0] : id;
            if (Array.isArray(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid id",
                });
            }
            const mobile = await this.mobileService.getMobileByUserIdAndId(resolvedUserId, mobileId);
            if (!mobile) {
                return res.status(404).json({
                    success: false,
                    message: "Mobile not found",
                });
            }
            res.status(200).json({
                success: true,
                message: "Mobile fetched successfully",
                data: mobile,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to fetch mobile",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
    createMobile = async (req, res) => {
        try {
            const mobile = req.body;
            // Basic validation
            if (!mobile.title ||
                !mobile.shortDescription ||
                !mobile.description ||
                !mobile.price ||
                !mobile.brand ||
                !mobile.releaseDate) {
                return res.status(400).json({
                    success: false,
                    message: "All required fields are required.",
                });
            }
            const result = await this.mobileService.createMobile(mobile);
            res.status(201).json({
                success: true,
                message: "Mobile added successfully.",
                data: result,
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to add mobile.",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
    deleteMobile = async (req, res) => {
        try {
            const { userId, id } = req.params;
            const resolvedUserId = Array.isArray(userId) ? userId[0] : userId;
            const mobileId = Array.isArray(id) ? id[0] : id;
            if (Array.isArray(id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid id",
                });
            }
            const result = await this.mobileService.deleteMobile(resolvedUserId, mobileId);
            if (result.deletedCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Mobile not found or unauthorized",
                });
            }
            res.status(200).json({
                success: true,
                message: "Mobile deleted successfully",
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: "Failed to delete mobile",
                error: error instanceof Error ? error.message : error,
            });
        }
    };
}
exports.MobileController = MobileController;
