const Story = require('../model/Story');

const isLastWeekOfMonth = () => {
    const today = new Date();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    return (lastDay - today.getDate()) < 7;
};

const promoteCurrentMonthFeatured = async () => {
    const now = new Date();
    const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const topStories = await Story.find({
        createdAt: { $gte: monthStart, $lte: monthEnd },
        featuredMonth: { $ne: yearMonth }
    })
        .sort({ wingCount: -1 })
        .limit(5)
        .exec();

    if (!topStories.length) return { promoted: 0 };

    const storyIds = topStories.map(s => s._id);
    await Story.updateMany(
        { _id: { $in: storyIds } },
        { $set: { isFeatured: true, featuredAt: now, featuredMonth: yearMonth } }
    ).exec();

    console.log(`[FeaturedPromotion] Promoted ${storyIds.length} stories for ${yearMonth}`);
    return { promoted: storyIds.length, yearMonth };
};

const schedulePromotion = () => {
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
    setInterval(async () => {
        if (isLastWeekOfMonth()) {
            await promoteCurrentMonthFeatured();
        }
    }, TWENTY_FOUR_HOURS);
};

module.exports = { isLastWeekOfMonth, promoteCurrentMonthFeatured, schedulePromotion };
