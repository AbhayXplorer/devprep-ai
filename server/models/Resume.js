import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resumeText: {
    type: String,
    required: true
  },
  targetJobDescription: {
    type: String,
    required: true
  },
  atsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  analysis: {
    summary: String,
    scoreDetails: {
      keywordMatch: Number,
      formatting: Number,
      impact: Number
    },
    missingKeywords: [String],
    skillGaps: [String],
    improvements: [{
      original: String,
      suggested: String,
      reason: String
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
