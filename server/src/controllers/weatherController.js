import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Destination } from '../models/Destination.js';
import { fetchWeatherForecast } from '../services/weatherService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getWeather = asyncHandler(async (req, res) => {
  let { lat, lng, destination } = req.query;
  let locationName = destination || '';

  if ((lat === undefined || lng === undefined) && destination) {
    if (!env.mongoUri) {
      throw new AppError(
        'Provide lat/lng coordinates or configure MONGODB_URI to look up destination coordinates.',
        503,
        'DB_NOT_CONFIGURED'
      );
    }
    await connectDB();
    const safePattern = new RegExp(`^${destination.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
    const destDoc = await Destination.findOne({
      $or: [{ slug: destination.toLowerCase() }, { name: safePattern }],
      isActive: true,
    }).lean();

    if (!destDoc) {
      throw new AppError(`Destination "${destination}" not found for weather lookup`, 404, 'DESTINATION_NOT_FOUND');
    }
    lat = destDoc.coordinates.lat;
    lng = destDoc.coordinates.lng;
    locationName = `${destDoc.name}, ${destDoc.state}`;
  }

  const weather = await fetchWeatherForecast({ lat, lng, locationName });
  res.status(200).json({
    success: true,
    data: { weather },
  });
});
