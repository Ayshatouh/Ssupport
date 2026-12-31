import { Op } from 'sequelize';
import { InfoBlock } from '../models/index.js';

export async function removePlaceholderCampaignPoints() {
  await InfoBlock.destroy({
    where: {
      [Op.or]: [
        { heading: 'For Kano Central' },
        { isPlaceholder: true },
        { description: { [Op.like]: '%will be published%' } },
        { description: { [Op.like]: '%Verified details%' } },
        { description: { [Op.like]: '%candidature for Kano%' } },
      ],
    },
  });
}
