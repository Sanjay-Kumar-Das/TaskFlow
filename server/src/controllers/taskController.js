
import mongoose from "mongoose";
import Task from "../models/Task.js";

const VALID_STATUSES = ["Pending", "In Progress", "Completed"];
const VALID_PRIORITIES = ["Low", "Medium", "High"];

const isValidTaskId = (id) => mongoose.isValidObjectId(id);

const validateTaskFields = (data, isUpdate = false) => {
    const errors = [];

    if (!isUpdate || data.title !== undefined) {
        if (
            typeof data.title !== "string" ||
            data.title.trim().length < 3 ||
            data.title.trim().length > 100
        ) {
            errors.push("Title must contain 3 to 100 characters");
        }
    }

    if (data.description !== undefined) {
        if (
            typeof data.description !== "string" ||
            data.description.length > 500
        ) {
            errors.push("Description must be a string of at most 500 characters");
        }
    }

    if (
        data.status !== undefined &&
        !VALID_STATUSES.includes(data.status)
    ) {
        errors.push("Invalid task status");
    }

    if (
        data.priority !== undefined &&
        !VALID_PRIORITIES.includes(data.priority)
    ) {
        errors.push("Invalid task priority");
    }

    if (data.dueDate !== undefined && data.dueDate !== null) {
        const date = new Date(data.dueDate);

        if (
            typeof data.dueDate !== "string" ||
            Number.isNaN(date.getTime())
        ) {
            errors.push("Invalid due date");
        }
    }

    return errors;
};

// CREATE TASK
export const createTask = async (req, res) => {
    const { title, description, status, priority, dueDate } = req.body;

    const errors = validateTaskFields(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: errors.join(", ")
        });
    }

    const task = await Task.create({
        title: title.trim(),
        description: description ?? "",
        status: status ?? "Pending",
        priority: priority ?? "Medium",
        dueDate: dueDate ?? null,

        // Never accept task ownership from the frontend
        user: req.user.id
    });

    return res.status(201).json({
        success: true,
        message: "Task created successfully",
        task
    });
};

// GET ALL TASKS WITH SEARCH, FILTER, SORT AND PAGINATION
export const getTasks = async (req, res) => {
    const {
        search = "",
        status,
        priority,
        sortBy = "createdAt",
        order = "desc"
    } = req.query;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid pagination values"
        });
    }

    if (typeof search !== "string" || search.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Invalid search query"
        });
    }

    if (status && !VALID_STATUSES.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid status filter"
        });
    }

    if (priority && !VALID_PRIORITIES.includes(priority)) {
        return res.status(400).json({
            success: false,
            message: "Invalid priority filter"
        });
    }

    const allowedSortFields = ["createdAt", "updatedAt", "dueDate", "title"];

    if (
        !allowedSortFields.includes(sortBy) ||
        !["asc", "desc"].includes(order)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid sorting parameters"
        });
    }

    const filter = {
        user: req.user.id
    };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (search.trim()) {
        const escapedSearch = search.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.title = {
            $regex: escapedSearch,
            $options: "i"
        };
    }

    const skip = (page - 1) * limit;

    const sortDirection = order === "asc" ? 1 : -1;

    const [tasks, totalTasks] = await Promise.all([
        Task.find(filter)
            .sort({ [sortBy]: sortDirection, _id: 1 })
            .skip(skip)
            .limit(limit),

        Task.countDocuments(filter)
    ]);

    return res.status(200).json({
        success: true,
        totalTasks,
        currentPage: page,
        totalPages: Math.ceil(totalTasks / limit),
        tasks
    });
};

// GET SINGLE TASK
export const getTaskById = async (req, res) => {
    const { id } = req.params;

    if (!isValidTaskId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
    }

    const task = await Task.findOne({
        _id: id,
        user: req.user.id
    });

    if (!task) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    return res.status(200).json({
        success: true,
        task
    });
};

// UPDATE TASK
export const updateTask = async (req, res) => {
    const { id } = req.params;

    if (!isValidTaskId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
    }

    const allowedFields = [
        "title",
        "description",
        "status",
        "priority",
        "dueDate"
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (Object.hasOwn(req.body, field)) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: "No valid fields provided for update"
        });
    }

    const errors = validateTaskFields(updates, true);

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: errors.join(", ")
        });
    }

    if (updates.title !== undefined) {
        updates.title = updates.title.trim();
    }

    const task = await Task.findOne({
        _id: id,
        user: req.user.id
    });

    if (!task) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    Object.assign(task, updates);

    await task.save();

    return res.status(200).json({
        success: true,
        message: "Task updated successfully",
        task
    });
};

// DELETE TASK
export const deleteTask = async (req, res) => {
    const { id } = req.params;

    if (!isValidTaskId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
    }

    const task = await Task.findOneAndDelete({
        _id: id,
        user: req.user.id
    });

    if (!task) {
        return res.status(404).json({
            success: false,
            message: "Task not found"
        });
    }

    return res.status(200).json({
        success: true,
        message: "Task deleted successfully"
    });
};