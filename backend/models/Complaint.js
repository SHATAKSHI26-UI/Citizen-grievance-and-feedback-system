const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],  // AI-generated
      default: 'medium',
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'pending-review', 'assigned', 'in-progress', 'resolved', 'rejected'],
      default: 'pending-review',
    },
    statusUpdates: {
      type: [
      {
        status: {
          type: String,
          required: true,
        },
        comment: {
          type: String,
        },
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
      ],
      default: [],
    },
    targetResolutionDate: {
      type: Date,
    },
    resolutionDate: {
      type: Date,
    },
    aiClassification: {
      department: String,
      confidence: Number,
    },
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: String,
      submittedAt: Date,
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    assignedOfficial: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    comments: [
      {
        text: {
          type: String,
          required: true,
        },
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    sentiment: {
      score: {
        type: Number,
        min: -1,
        max: 1,
      },
      label: {
        type: String,
        enum: ['negative', 'neutral', 'positive'],
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for geospatial/text search
complaintSchema.index({ location: 'text' });

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
