import User from "../models/User.js";
import Donation from "../models/Donation.js";
import Notification from "../models/Notification.js";
import Setting from "../models/Setting.js";
import DonorProfile from "../models/DonorProfile.js";

// ──────────────────────────────────────────────────────
// USER MANAGEMENT
// ──────────────────────────────────────────────────────

export const allUsers = async (
  req,
  res
) => {

  try {

    const users =
      await User.find({
        role: "donor",
      })

      .select("-password")

      .sort({
        createdAt: -1,
      });

    res.status(200).json({

      success: true,

      users,
    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,
    });
  }
};

// ──────────────────────────────────────────────────────
// NGO MANAGEMENT
// ──────────────────────────────────────────────────────

export const allNgos = async (
  req,
  res
) => {

  try {

    const ngos =
      await User.find({
        role: "receiver",
      })

      .select("-password")

      .sort({
        createdAt: -1,
      });

    res.json({

      success: true,

      ngos,
    });

  } catch (err) {

    res.status(500).json({

      success: false,

      message: err.message,
    });
  }
};

// ======================================================
// PENDING NGO APPROVALS
// ======================================================

export const pendingNgos =
  async (req, res) => {

    try {

      const ngos =
        await User.find({

          role: "receiver",

          isVerified: false,

          "verification.status":
            "pending",
        })

        .select("-password")

        .sort({
          createdAt: -1,
        });

      res.status(200).json({

        success: true,

        count: ngos.length,

        ngos,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ======================================================
// APPROVE NGO
// ======================================================

export const approveNgo =
  async (req, res) => {

    try {

      const ngo =
        await User.findByIdAndUpdate(
          req.params.id,
          {

            isVerified: true,

            "verification.status":
              "approved",
          },
          {
            new: true,
          }
        );

      await Notification.create({

        user: ngo._id,

        title:
          "NGO Approved",

        message:
          "Your NGO account has been approved by admin.",

        type: "verification",
      });

      res.json({

        success: true,

        message:
          "NGO approved successfully",

        ngo,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ======================================================
// REJECT NGO
// ======================================================

export const rejectNgo =
  async (req, res) => {

    try {

      const ngo =
        await User.findByIdAndUpdate(
          req.params.id,
          {

            isVerified: false,

            "verification.status":
              "rejected",
          },
          {
            new: true,
          }
        );

      await Notification.create({

        user: ngo._id,

        title:
          "NGO Rejected",

        message:
          "Your NGO verification request was rejected.",

        type: "verification",
      });

      res.json({

        success: true,

        message:
          "NGO rejected successfully",

        ngo,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ──────────────────────────────────────────────────────
// NGO ACTIVITY
// ──────────────────────────────────────────────────────

export const ngoActivity =
  async (req, res) => {

    try {

      const donations =
        await Donation.find({
          assignedNgo:
            req.params.id,
        })

        .populate(
          "donorId",
          "name email"
        )

        .sort({
          createdAt: -1,
        });

      res.json({

        success: true,

        activity: donations,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ──────────────────────────────────────────────────────
// DONATIONS
// ──────────────────────────────────────────────────────

export const allDonations =
  async (req, res) => {

    try {

      const donations =
        await Donation.find({
          deletedAt: null,
        })

        .populate(
          "donorId",
          "name email phoneNumber"
        )

        .populate(
          "assignedNgo",
          "orgName email phone"
        )

        .sort({
          createdAt: -1,
        });

      res.json({

        success: true,

        donations,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ======================================================
// MY DONATIONS
// ======================================================

export const myDonations =
  async (req, res) => {

    try {

      const filter = {
        donorId: req.user._id,
      };

      if (req.query.status) {

        filter.status =
          req.query.status;
      }

      const donations =
        await Donation.find(
          filter
        )

        .populate(
          "assignedNgo",
          "orgName email phone"
        )

        .sort({
          createdAt: -1,
        });

      res.json({

        success: true,

        donations,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ======================================================
// ASSIGN NGO
// ======================================================

// ======================================================
// ASSIGN NGO
// ======================================================

export const assignNgo =
  async (req, res) => {

    try {

      const { ngoId } =
        req.body;

      // ==================================================
      // VALIDATE NGO
      // ==================================================

      if (!ngoId) {

        return res.status(400).json({

          success: false,

          message:
            "NGO ID is required",
        });
      }

      // ==================================================
      // FIND DONATION
      // ==================================================

      const donation =
        await Donation.findById(
          req.params.id
        );

      if (!donation) {

        return res.status(404).json({

          success: false,

          message:
            "Donation not found",
        });
      }

      // ==================================================
      // ASSIGN NGO
      // ==================================================

      donation.assignedNgo =
        ngoId;

      donation.status =
  "pending_ngo_acceptance";

      await donation.save();

      // ==================================================
      // POPULATE NGO (include capacity and contact details)
      // ==================================================

      await donation.populate(
        "assignedNgo",
        "orgName name contactPerson phone phoneNumber email address latitude longitude capacity"
      );

      // ==================================================
      // NGO NOTIFICATION
      // ==================================================

      await Notification.create({

        user: ngoId,

        donationId:
          donation._id,

        title:
          "Donation Assigned",

        message:
`A donation "${donation.foodName}" has been assigned to your NGO. Please accept or decline this assignment.`, 

        type:
          "donation_accepted",
      });

      // ==================================================
      // DONOR NOTIFICATION
      // ==================================================

      await Notification.create({

        user:
          donation.donorId,

        donationId:
          donation._id,

        title:
          "Donation Matched",

        message:
          `Your donation "${donation.foodName}" has been assigned to an NGO.`,

        type:
          "donation_accepted",
      });

      // ==================================================
      // RESPONSE
      // ==================================================

      res.status(200).json({

        success: true,

        message:
          "NGO assigned successfully",

        donation,
      });

    } catch (err) {

      console.error(
        "ASSIGN NGO ERROR =>",
        err
      );

      res.status(500).json({

        success: false,

        message:
          err.message,
      });
    }
  };
// ──────────────────────────────────────────────────────
// STATS
// ──────────────────────────────────────────────────────

export const stats =
  async (req, res) => {

    try {

      const [
        donors,
        ngos,
        donations,
        completed,
      ] =
        await Promise.all([

          User.countDocuments({
            role: "donor",
          }),

          User.countDocuments({
            role: "receiver",

            isVerified: true,
          }),

          Donation.countDocuments({
            deletedAt: null,
          }),

          Donation.countDocuments({
            status:
              "delivered",
          }),
        ]);

      res.json({

        success: true,

        donors,
        ngos,
        donations,
        completed,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ──────────────────────────────────────────────────────
// REPORTS
// ──────────────────────────────────────────────────────

export const generateReport =
  async (req, res) => {

    try {

      const [
        donors,
        ngos,
        totalDonations,
        completed,
        cancelled,
        pending,
      ] =
        await Promise.all([

          User.countDocuments({
            role: "donor",
          }),

          User.countDocuments({
            role: "receiver",
          }),

          Donation.countDocuments({
            deletedAt: null,
          }),

          Donation.countDocuments({
            status:
              "delivered",
          }),

          Donation.countDocuments({
            status:
              "cancelled",
          }),

          Donation.countDocuments({
            status:
              "pending",
          }),
        ]);

      const byFoodCategory =
        await Donation.aggregate([
          {
            $match: {
              deletedAt: null,
            },
          },
          {
            $group: {
              _id:
                "$foodCategory",

              count: {
                $sum: 1,
              },
            },
          },
        ]);

      res.json({

        success: true,

        report: {

          donors,
          ngos,
          totalDonations,
          completed,
          cancelled,
          pending,
          byFoodCategory,
        },
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

// ──────────────────────────────────────────────────────
// SETTINGS
// ──────────────────────────────────────────────────────

export const getSettings =
  async (req, res) => {

    try {

      const radiusKm =
        await Setting.getDonorRadiusKm();

      res.json({

        success: true,

        settings: {
          radiusKm,
        },
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };

export const setDonorRadius =
  async (req, res) => {

    try {

      const { radiusKm } =
        req.body;

      if (
        !radiusKm ||
        isNaN(radiusKm)
      ) {

        return res.status(400).json({

          success: false,

          message:
            "Valid radius required",
        });
      }

      const setting =
        await Setting.findOneAndUpdate(
          {
            key:
              "donorMapRadiusKm",
          },
          {
            value:
              Number(radiusKm),
          },
          {
            upsert: true,
            new: true,
          }
        );

      res.json({

        success: true,

        message:
          "Radius updated",

        setting,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };
  // ======================================================
// DELETE DONATION
// ======================================================

export const deleteDonation =
  async (req, res) => {

    try {

      const donation =
        await Donation.findByIdAndUpdate(
          req.params.id,
          {
            deletedAt: new Date(),
          },
          {
            new: true,
          }
        );

      res.json({

        success: true,

        message:
          "Donation deleted successfully",

        donation,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };
  // ======================================================
// DELETE NGO
// ======================================================

export const deleteNgo =
  async (req, res) => {

    try {

      await User.findByIdAndDelete(
        req.params.id
      );

      res.json({

        success: true,

        message:
          "NGO deleted successfully",
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };
  // ======================================================
// UPDATE DONATION
// ======================================================

export const updateDonation = async (req, res) => {
  try {
    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    )
    .populate("donorId", "name email phoneNumber")      // ✅ add this
    .populate("assignedNgo", "orgName email phone");    // ✅ add this

    res.json({
      success: true,
      donation,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
  // ======================================================
// UPDATE NGO
// ======================================================

export const updateNgo =
  async (req, res) => {

    try {

      const ngo =
        await User.findByIdAndUpdate(
          req.params.id,
          req.body,
          {
            new: true,
          }
        )

        .select("-password");

      res.json({

        success: true,

        ngo,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message: err.message,
      });
    }
  };
  // ──────────────────────────────────────────────────────
// DELETE USER
// ──────────────────────────────────────────────────────

export const deleteUser =
  async (req, res) => {

    try {

      await User.findByIdAndDelete(
        req.params.id
      );

      res.json({

        success: true,

        message:
          "User deleted successfully",
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message:
          err.message,
      });
    }
  };

// ──────────────────────────────────────────────────────
// UPDATE USER
// ──────────────────────────────────────────────────────

export const updateUser =
  async (req, res) => {

    try {

      const user =
        await User.findByIdAndUpdate(

          req.params.id,

          req.body,

          {
            new: true,
          }
        )

        .select("-password");

      res.json({

        success: true,

        user,
      });

    } catch (err) {

      res.status(500).json({

        success: false,

        message:
          err.message,
      });
    }
  };