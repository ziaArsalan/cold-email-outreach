const mongoose = require('mongoose')

const memberGroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    color: { type: String, trim: true, default: '#60a5fa' },
  },
  { timestamps: true },
)

memberGroupSchema.index({ name: 1 })

module.exports = mongoose.model('MemberGroup', memberGroupSchema)
