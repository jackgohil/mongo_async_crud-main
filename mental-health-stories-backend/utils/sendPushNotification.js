const { Expo } = require('expo-server-sdk');

const expo = new Expo();

const sendPushNotification = async (pushTokens, title, body, data = {}) => {
    if (!pushTokens || !pushTokens.length) return;

    const messages = [];
    for (const pushToken of pushTokens) {
        if (!Expo.isExpoPushToken(pushToken)) {
            console.error(`Push token ${pushToken} is not a valid Expo push token`);
            continue;
        }
        messages.push({
            to: pushToken,
            sound: 'default',
            title,
            body,
            data
        });
    }

    if (!messages.length) return;

    const chunks = expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
        try {
            const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
            ticketChunk.forEach((ticket, idx) => {
                if (ticket.status === 'error') {
                    console.error(`Error sending push notification to ${chunk[idx].to}: ${ticket.message}`);
                }
            });
        } catch (err) {
            console.error('Failed to send push notification chunk:', err.message);
        }
    }
};

module.exports = { sendPushNotification };
