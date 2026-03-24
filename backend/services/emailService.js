const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || 587,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }

    async sendReply(toEmail, toName, subject, message, originalMessage) {
        const mailOptions = {
            from: `"RedGoTrip Support" <${process.env.SMTP_USER}>`,
            to: toEmail,
            subject: `Re: ${subject}`,
            html: this.getReplyTemplate(toName, message, originalMessage)
        };

        try {
            const info = await this.transporter.sendMail(mailOptions);
            console.log('Email sent:', info.messageId);
            return { success: true, messageId: info.messageId };
        } catch (error) {
            console.error('Email send error:', error);
            throw error;
        }
    }

    getReplyTemplate(name, replyMessage, originalMessage) {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #334f7f 0%, #764ba2 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }
                    .reply-box { background: white; padding: 20px; border-left: 4px solid #334f7f; margin: 20px 0; }
                    .original-box { background: #f0f0f0; padding: 15px; border-radius: 5px; font-style: italic; }
                    .footer { margin-top: 20px; text-align: center; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h2>RedGoTrip Support</h2>
                    </div>
                    <div class="content">
                        <p>Dear <strong>${name}</strong>,</p>
                        
                        <div class="reply-box">
                            ${replyMessage.replace(/\n/g, '<br>')}
                        </div>
                        
                        <p>Best regards,<br>
                        <strong>RedGoTrip Team</strong></p>
                        
                        <div class="original-box">
                            <p><strong>Original Message:</strong></p>
                            <p>${originalMessage.replace(/\n/g, '<br>')}</p>
                        </div>
                    </div>
                    <div class="footer">
                        <p>© ${new Date().getFullYear()} RedGoTrip. All rights reserved.</p>
                        <p>This is a reply to your inquiry. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }
}

module.exports = new EmailService();