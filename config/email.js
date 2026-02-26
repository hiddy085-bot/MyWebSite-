// config/email.js - Mfumo wa kutuma barua pepe
const nodemailer = require('nodemailer');

// Configuration ya email (BADILISHA na data yako)
const EMAIL_CONFIG = {
    service: 'gmail', // au 'yahoo', 'outlook', nk.
    auth: {
        user: 'barua.pepe.yako@gmail.com', // WEKA BARUA PEPE YAKO HAPA
        pass: 'password yako' // WEKA PASSWORD YAKO HAPA
    }
};

// Unda transporter
const createTransporter = async () => {
    // Kwa production (Render), tumia email halisi
    if (process.env.NODE_ENV === 'production') {
        return nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    }
    
    // Kwa majaribio (local), tumia ethereal
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass
        }
    });
};

// Tuma barua pepe kwa mteja
const sendCustomerEmail = async (ombi) => {
    try {
        // Kama mteja hana barua pepe, usitume
        if (!ombi.barua) {
            console.log('📧 Mteja hana barua pepe, hakuna email iliyotumwa');
            return;
        }
        
        const transporter = await createTransporter();
        
        const mailOptions = {
            from: '"Welding Solutions" <info@weldingsolutions.com>',
            to: ombi.barua,
            subject: 'Asante kwa kuwasiliana nasi',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2c3e50;">Asante ${ombi.jina}!</h2>
                    <p>Tumepokea ombi lako na tutawasiliana nawe hivi karibuni.</p>
                    
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #2c3e50; margin-top: 0;">Muhtasari wa ombi lako:</h3>
                        <p><strong>Bidhaa:</strong> ${ombi.bidhaa}</p>
                        <p><strong>Ujumbe wako:</strong> ${ombi.ujumbe}</p>
                        <p><strong>Tarehe:</strong> ${new Date().toLocaleString('sw-TZ')}</p>
                    </div>
                    
                    <p>Tutakupigia simu kwenye namba <strong>${ombi.simu}</strong> hivi karibuni.</p>
                    
                    <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
                    
                    <p style="color: #7f8c8d; font-size: 0.9em;">
                        Welding Solutions - Mageti na Madirisha bora<br>
                    </p>
                </div>
            `
        };
        
        const info = await transporter.sendMail(mailOptions);
        console.log('📧 Email kwa mteja imetumwa:', info.messageId);
        
        // Kwa majaribio, onyesha URL ya kuona email
        if (info.messageId && nodemailer.getTestMessageUrl) {
            console.log('🔗 Angalia email hapa:', nodemailer.getTestMessageUrl(info));
        }
        
        return info;
    } catch (error) {
        console.error('❌ Kosa la kutuma email kwa mteja:', error.message);
    }
};

// Tuma barua pepe kwa admin (wewe)
const sendAdminEmail = async (ombi) => {
    try {
        const transporter = await createTransporter();
        
        // Tumia email ya admin kutoka environment au default
        const adminEmail = process.env.ADMIN_EMAIL || 'barua.pepe.yako@gmail.com';
        
        const mailOptions = {
            from: '"Welding System" <system@weldingsolutions.com>',
            to: adminEmail,
            subject: '🔔 Ombi Jipya la Mteja',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #e74c3c;">🔔 Ombi Jipya limewasilishwa!</h2>
                    
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #2c3e50; margin-top: 0;">Taarifa za Mteja:</h3>
                        
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0;"><strong>Jina:</strong></td>
                                <td style="padding: 8px 0;">${ombi.jina}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0;"><strong>Simu:</strong></td>
                                <td style="padding: 8px 0;">${ombi.simu}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0;"><strong>Barua pepe:</strong></td>
                                <td style="padding: 8px 0;">${ombi.barua || 'Hakuna'}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0;"><strong>Bidhaa:</strong></td>
                                <td style="padding: 8px 0;">${ombi.bidhaa}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0;"><strong>Ujumbe:</strong></td>
                                <td style="padding: 8px 0;">${ombi.ujumbe}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0;"><strong>Tarehe:</strong></td>
                                <td style="padding: 8px 0;">${new Date().toLocaleString('sw-TZ')}</td>
                            </tr>
                        </table>
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="http://localhost:3000/admin" 
                           style="background: #3498db; color: white; padding: 12px 25px; 
                                  text-decoration: none; border-radius: 5px; display: inline-block;">
                            🔍 Angalia kwenye Admin Dashboard
                        </a>
                    </div>
                    
                    <p style="color: #7f8c8d; font-size: 0.9em;">
                        *Unaweza kubadilisha status ya ombi hili kwenye dashboard.
                    </p>
                </div>
            `
        };
        
        const info = await transporter.sendMail(mailOptions);
        console.log('📧 Email kwa admin imetumwa:', info.messageId);
        
        if (info.messageId && nodemailer.getTestMessageUrl) {
            console.log('🔗 Angalia email admin hapa:', nodemailer.getTestMessageUrl(info));
        }
        
        return info;
    } catch (error) {
        console.error('❌ Kosa la kutuma email kwa admin:', error.message);
    }
};

// Tuma barua pepe kwa mteja na admin
const sendEmails = async (ombi) => {
    console.log('📧 Inatuma emails...');
    
    // Tuma kwa mteja (kama ana barua pepe)
    if (ombi.barua) {
        await sendCustomerEmail(ombi);
    } else {
        console.log('📧 Mteja hana barua pepe, imerukwa');
    }
    
    // Tuma kwa admin (kila mara)
    await sendAdminEmail(ombi);
    
    console.log('✅ Email zimetumwa');
};

module.exports = { sendEmails };