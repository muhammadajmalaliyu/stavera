import express from "express";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Review from "../models/Review.js";
import { protect, restrictTo } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);
router.use(restrictTo("admin"));

// ── PLATFORM STATS ────────────────────────────────
router.get("/stats", async (req, res) => {
  try {
    const [
      totalWorkers,
      verifiedWorkers,
      totalEmployers,
      openJobs,
      totalJobs,
      totalReviews,
      pendingVerifications,
    ] = await Promise.all([
      User.countDocuments({ role: "worker" }),
      User.countDocuments({ role: "worker", ninVerified: true }),
      User.countDocuments({ role: "employer" }),
      Job.countDocuments({ status: "open" }),
      Job.countDocuments(),
      Review.countDocuments(),
      User.countDocuments({ role: "worker", ninVerified: false }),
    ]);

    // Count total pending applications across all jobs
    const jobsWithApps = await Job.find({
      "applications.0": { $exists: true },
    });
    const pendingApplications = jobsWithApps.reduce((sum, job) => {
      return (
        sum + job.applications.filter((a) => a.status === "pending").length
      );
    }, 0);

    // Count staff requests
    let pendingRequests = 0;
    try {
      const { StaffRequest } = await import("./requests.js");
      pendingRequests = await StaffRequest.countDocuments({
        status: "pending",
      });
    } catch {}

    const recentWorkers = await User.find({ role: "worker" })
      .sort("-createdAt")
      .limit(5)
      .select("fullName primarySkill state ninVerified createdAt email phone");

    const recentJobs = await Job.find()
      .sort("-createdAt")
      .limit(5)
      .populate("employer", "fullName organisationName");

    res.json({
      success: true,
      stats: {
        totalWorkers,
        verifiedWorkers,
        totalEmployers,
        openJobs,
        totalJobs,
        totalReviews,
        pendingVerifications,
        pendingApplications,
        pendingRequests,
      },
      recentWorkers,
      recentJobs,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── GET ALL USERS (filterable by role and verified) ──
router.get("/users", async (req, res) => {
  try {
    const { role, verified, page = 1, limit = 100, search } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (verified === "true") filter.ninVerified = true;
    if (verified === "false") filter.ninVerified = false;
    if (search)
      filter.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { primarySkill: { $regex: search, $options: "i" } },
        { state: { $regex: search, $options: "i" } },
      ];

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort("-createdAt")
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── VERIFY WORKER ─────────────────────────────────
router.put("/verify-worker/:id", async (req, res) => {
  try {
    const worker = await User.findOneAndUpdate(
      { _id: req.params.id, role: "worker" },
      { ninVerified: true, backgroundChecked: true },
      { new: true },
    ).select("-password");

    if (!worker)
      return res
        .status(404)
        .json({ success: false, message: "Worker not found" });
    res.json({
      success: true,
      message: `${worker.fullName} has been verified`,
      worker,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── REJECT WORKER VERIFICATION ────────────────────
router.put("/reject-worker/:id", async (req, res) => {
  try {
    const worker = await User.findOneAndUpdate(
      { _id: req.params.id, role: "worker" },
      { ninVerified: false },
      { new: true },
    ).select("-password");

    if (!worker)
      return res
        .status(404)
        .json({ success: false, message: "Worker not found" });
    res.json({ success: true, message: `${worker.fullName} rejected`, worker });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── SUSPEND / REACTIVATE USER ─────────────────────
router.put("/toggle-user/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    user.isActive = !user.isActive;
    await user.save();
    res.json({
      success: true,
      message: `User ${user.isActive ? "reactivated" : "suspended"}`,
      isActive: user.isActive,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── GET ALL JOBS ──────────────────────────────────
router.get("/jobs", async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("employer", "fullName organisationName")
        .sort("-createdAt")
        .skip(skip)
        .limit(Number(limit)),
      Job.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      jobs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── DELETE JOB ────────────────────────────────────
router.delete("/jobs/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });
    res.json({ success: true, message: "Job removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── GET ALL REVIEWS ───────────────────────────────
router.get("/reviews", async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("employer", "fullName")
      .populate("worker", "fullName primarySkill")
      .sort("-createdAt")
      .limit(50);
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// ── DELETE REVIEW ─────────────────────────────────
router.delete("/reviews/:id", async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Review removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;

// ── UPDATE APPLICATION STATUS ─────────────────────
router.put("/jobs/:jobId/application/:appIndex", async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findById(req.params.jobId);
    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });

    const idx = parseInt(req.params.appIndex);
    if (!job.applications[idx])
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });

    job.applications[idx].status = status;
    if (status === "hired") job.status = "filled";
    await job.save();

    res.json({ success: true, message: `Application ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});
