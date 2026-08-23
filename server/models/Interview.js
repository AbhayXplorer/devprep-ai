import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['interviewer', 'candidate'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobRole: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Junior', 'Mid', 'Senior'],
    required: true
  },
  status: {
    type: String,
    enum: ['ongoing', 'completed'],
    default: 'ongoing'
  },
  chatHistory: [chatMessageSchema],
  feedback: {
    score: { type: Number, min: 0, max: 100 },
    summary: String,
    technicalScore: { type: Number, min: 0, max: 100 },
    behavioralScore: { type: Number, min: 0, max: 100 },
    recommendations: [String],
    codeReview: [{
      snippet: String,
      improvement: String,
      language: String
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
