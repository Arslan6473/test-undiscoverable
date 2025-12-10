const mongoose = require('mongoose')

const contactUsSchema = mongoose.Schema({
    id: {
        type: String,
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: false
    },
    status: {
        type: String,
        default: 'Unanswered'
    },
    type: {
        type: String,
        default: 'Contact Form'
    },
    is_verified: {
        type: Boolean,
        default: false
    }
})
const contactusmodel = mongoose.model('contactus', contactUsSchema)

module.exports = contactusmodel