const { Contact, Newsletter } = require('../models');

class ContactController {
    // Submit contact form
    static async submitContact(req, res) {
        try {
            const { name, email, phone, subject, message } = req.body;

            const messageId = await Contact.create({ name, email, phone, subject, message });

            res.status(201).json({ 
                message: 'Message sent successfully',
                messageId 
            });
        } catch (error) {
            console.error('Submit contact error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get all messages (admin only)
    static async getAllMessages(req, res) {
        try {
            const messages = await Contact.findAll();
            res.json(messages);
        } catch (error) {
            console.error('Get messages error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get message by ID (admin only)
    static async getMessageById(req, res) {
        try {
            const message = await Contact.findById(req.params.id);
            if (!message) {
                return res.status(404).json({ message: 'Message not found' });
            }
            res.json(message);
        } catch (error) {
            console.error('Get message error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Update message status (admin only)
    static async updateMessageStatus(req, res) {
        try {
            const { status } = req.body;
            
            const message = await Contact.findById(req.params.id);
            if (!message) {
                return res.status(404).json({ message: 'Message not found' });
            }

            await Contact.updateStatus(req.params.id, status);

            res.json({ message: 'Message status updated successfully' });
        } catch (error) {
            console.error('Update message error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Delete message (admin only)
    static async deleteMessage(req, res) {
        try {
            const message = await Contact.findById(req.params.id);
            if (!message) {
                return res.status(404).json({ message: 'Message not found' });
            }

            await Contact.delete(req.params.id);

            res.json({ message: 'Message deleted successfully' });
        } catch (error) {
            console.error('Delete message error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Subscribe to newsletter
    static async subscribeNewsletter(req, res) {
        try {
            const { email } = req.body;

            const subscriberId = await Newsletter.subscribe(email);

            res.status(201).json({ 
                message: 'Subscribed successfully',
                subscriberId 
            });
        } catch (error) {
            if (error.message === 'Email already subscribed') {
                return res.status(400).json({ message: error.message });
            }
            console.error('Subscribe error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Unsubscribe from newsletter
    static async unsubscribeNewsletter(req, res) {
        try {
            const { email } = req.body;

            await Newsletter.unsubscribe(email);

            res.json({ message: 'Unsubscribed successfully' });
        } catch (error) {
            console.error('Unsubscribe error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get newsletter stats (admin only)
    static async getNewsletterStats(req, res) {
        try {
            const count = await Newsletter.getCount();
            const subscribers = await Newsletter.findAll();
            
            res.json({
                total: count,
                subscribers
            });
        } catch (error) {
            console.error('Get newsletter stats error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }


    // Send reply to message
static async sendReply(req, res) {
    try {
        const { id } = req.params;
        const { replyMessage } = req.body;

        // Get original message
        const message = await Contact.findById(id);
        if (!message) {
            return res.status(404).json({ message: 'Message not found' });
        }

        // Send email
        await EmailService.sendReply(
            message.email,
            message.name,
            message.subject || 'Your Inquiry',
            replyMessage,
            message.message
        );

        // Update message status to 'replied'
        await Contact.updateStatus(id, 'replied');

        res.json({ 
            success: true, 
            message: 'Reply sent successfully' 
        });
    } catch (error) {
        console.error('Send reply error:', error);
        res.status(500).json({ 
            message: 'Failed to send reply: ' + error.message 
        });
    }
}
}

module.exports = ContactController;