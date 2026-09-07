import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    dateTime: {
      type: Date,
      required: true
    },
    durationMinutes: {
      type: Number,
      default: 60
    },
    googleCalendarEventId: {
      type: String,
      default: ''
    },
    meetLink: {
      type: String,
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    attendees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team'
    }
  },
  { timestamps: true }
);

export const Event = mongoose.model('Event', eventSchema);
