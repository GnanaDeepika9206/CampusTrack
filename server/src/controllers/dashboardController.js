
const Application = require("../models/Application");
const Interview = require("../models/Interview");

// Get Student Dashboard
const getDashboard = async (req, res) => {
  try {
    const studentId = req.user._id;

    // Fetch dashboard data from MongoDB
    const [
      totalApplications,
      totalInterviews,
      applicationsByStatus,
      upcomingInterviews,
      recentApplications,
    ] = await Promise.all([
      Application.countDocuments({
        student: studentId,
      }),

      Interview.countDocuments({
        student: studentId,
      }),

      Application.aggregate([
        {
          $match: {
            student: studentId,
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Interview.find({
        student: studentId,
        interviewDate: { $gte: new Date() },
        status: "Scheduled",
      })
        .sort({ interviewDate: 1 })
        .limit(5),

      Application.find({
        student: studentId,
      })
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    return res.status(200).json({
      success: true,
      dashboard: {
        totalApplications,
        totalInterviews,
        applicationsByStatus,
        upcomingInterviews,
        recentApplications,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard data",
    });
  }
};

module.exports = { getDashboard };
