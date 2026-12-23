const mongoose = require('mongoose')

const whatsappAccountSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    phoneNumberId: { type: String, required: true, trim: true },
    displayPhone: { type: String, trim: true },
    token: { type: String, required: true, select: false },
    templateName: { type: String, required: true, trim: true },
    templateLang: { type: String, trim: true, default: 'en' },
    graphVersion: { type: String, trim: true, default: 'v21.0' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

whatsappAccountSchema.index({ isActive: 1 })

const sanitize = (doc) => {
  if (!doc) return doc
  const o = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc }
  delete o.token
  return o
}

module.exports = mongoose.model('WhatsappAccount', whatsappAccountSchema)
module.exports.sanitize = sanitize
