import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../config/env.js';
import { Destination } from '../models/Destination.js';
import { Spot } from '../models/Spot.js';
import { Stay } from '../models/Stay.js';
import { TransportOption } from '../models/TransportOption.js';
import { calculateTripBudget } from './budgetService.js';
import { buildDayWiseItinerary } from './itineraryService.js';
import { AppError } from '../utils/AppError.js';

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey);
}

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const TOOL_DECLARATIONS = [
  {
    name: 'search_destinations',
    description:
      'Search Indian travel destinations in TripMate MongoDB catalog by name, state, category, or max daily budget.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: { type: Type.STRING, description: 'Optional city, state, or keyword' },
        category: {
          type: Type.STRING,
          description: 'Optional category: hills, beach, heritage, spiritual, adventure, city',
        },
        maxDailyBudget: {
          type: Type.NUMBER,
          description: 'Optional maximum daily budget-tier living allowance in INR',
        },
      },
    },
  },
  {
    name: 'search_transport_and_stays',
    description:
      'Fetch seeded transport options (marked sample prices) and stays & sightseeing spots for a destination from MongoDB.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        destination: { type: Type.STRING, description: 'Destination name or slug (e.g. Munnar, Goa)' },
        fromCity: { type: Type.STRING, description: 'Optional origin city (e.g. Chennai, Bengaluru)' },
        mode: { type: Type.STRING, description: 'Optional mode filter: bus, train, flight, or all' },
        maxStayPrice: { type: Type.NUMBER, description: 'Optional max stay price per night in INR' },
      },
      required: ['destination'],
    },
  },
  {
    name: 'build_or_edit_itinerary',
    description:
      'Build or customize a day-wise budget itinerary strictly using MongoDB spots, stays, and sample transit prices.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        destination: { type: Type.STRING, description: 'Destination name or slug' },
        fromCity: { type: Type.STRING, description: 'Origin city' },
        startDate: { type: Type.STRING, description: 'Start date YYYY-MM-DD' },
        endDate: { type: Type.STRING, description: 'End date YYYY-MM-DD' },
        travellers: { type: Type.INTEGER, description: 'Number of travellers' },
        totalBudget: { type: Type.NUMBER, description: 'Total trip budget in INR' },
        pace: { type: Type.STRING, description: 'relaxed, balanced, or packed' },
        includeSpots: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Optional spot names to make sure are included',
        },
        excludeSpots: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Optional spot names to exclude',
        },
      },
      required: ['destination', 'totalBudget'],
    },
  },
  {
    name: 'calculate_budget',
    description:
      'Deterministically calculate exact total trip cost, remaining budget, and per-person cost from explicit DB rates.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        totalBudget: { type: Type.NUMBER, description: 'Total trip budget in INR' },
        travellers: { type: Type.INTEGER, description: 'Number of travellers' },
        nights: { type: Type.INTEGER, description: 'Number of stay nights' },
        transportSamplePricePerPerson: {
          type: Type.NUMBER,
          description: 'Sample transit price per person from DB',
        },
        stayPricePerNight: { type: Type.NUMBER, description: 'Stay nightly rate from DB' },
        maxGuestsPerRoom: { type: Type.INTEGER, description: 'Max guests per room from DB' },
        spotEntryFeesPerPerson: {
          type: Type.ARRAY,
          items: { type: Type.NUMBER },
          description: 'Entry fee list from DB spots',
        },
        dailyFoodAndLocalAllowance: {
          type: Type.NUMBER,
          description: 'Daily food+local allowance per person from DB destination',
        },
      },
      required: ['totalBudget', 'travellers', 'nights'],
    },
  },
];

async function findDestinationByNameOrSlug(destInput) {
  const safe = new RegExp(`^${escapeRegex(destInput)}`, 'i');
  return Destination.findOne({
    isActive: true,
    $or: [{ slug: String(destInput).toLowerCase() }, { name: safe }, { state: safe }],
  }).lean();
}

export async function executeAiTool(name, args = {}) {
  if (name === 'search_destinations') {
    const filter = { isActive: true };
    if (args.query) {
      const regex = new RegExp(escapeRegex(args.query), 'i');
      filter.$or = [{ name: regex }, { state: regex }, { tagline: regex }];
    }
    if (args.category && args.category !== 'all') {
      filter.categories = args.category;
    }
    if (args.maxDailyBudget !== undefined) {
      filter['estimatedDailyBudget.budget'] = { $lte: Number(args.maxDailyBudget) };
    }
    const destinations = await Destination.find(filter)
      .select('name slug state categories bestSeason estimatedDailyBudget avgRating tagline')
      .sort({ avgRating: -1 })
      .limit(6)
      .lean();
    return { count: destinations.length, destinations };
  }

  if (name === 'search_transport_and_stays') {
    const dest = await findDestinationByNameOrSlug(args.destination);
    if (!dest) {
      const all = await Destination.find({ isActive: true }).select('name slug state').lean();
      return { error: `Destination "${args.destination}" not found in DB`, availableDestinations: all };
    }

    const transportFilter = {
      toDestination: dest._id,
      ...(args.mode && args.mode !== 'all' ? { mode: args.mode } : {}),
    };
    const allTransports = await TransportOption.find(transportFilter)
      .sort({ samplePrice: 1 })
      .lean();
    const matchedTransports = args.fromCity
      ? allTransports.filter(
          (t) => t.fromCity.toLowerCase() === String(args.fromCity).trim().toLowerCase()
        )
      : allTransports;

    const stayFilter = {
      destination: dest._id,
      isAvailable: true,
      ...(args.maxStayPrice ? { pricePerNight: { $lte: Number(args.maxStayPrice) } } : {}),
    };
    const [stays, spots] = await Promise.all([
      Stay.find(stayFilter)
        .select('name type pricePerNight maxGuestsPerRoom budgetTier rating amenities')
        .sort({ pricePerNight: 1 })
        .lean(),
      Spot.find({ destination: dest._id })
        .select('name category entryFee avgDurationMins bestTimeOfDay rating')
        .sort({ rating: -1 })
        .lean(),
    ]);

    return {
      destination: {
        name: dest.name,
        slug: dest.slug,
        state: dest.state,
        estimatedDailyBudget: dest.estimatedDailyBudget,
      },
      priceNote: 'All transport fares are seeded sample prices.',
      transports: (matchedTransports.length > 0 ? matchedTransports : allTransports).map((t) => ({
        id: String(t._id),
        mode: t.mode,
        fromCity: t.fromCity,
        toCity: t.toCity,
        operator: t.operator,
        classType: t.classType,
        durationMins: t.durationMins,
        samplePrice: t.samplePrice,
        isSamplePrice: true,
      })),
      exactOriginMatched: matchedTransports.length > 0,
      stays,
      spots,
    };
  }

  if (name === 'build_or_edit_itinerary') {
    const dest = await findDestinationByNameOrSlug(args.destination);
    if (!dest) {
      return { error: `Destination "${args.destination}" not found in DB` };
    }

    let [spots, stays, allTransports] = await Promise.all([
      Spot.find({ destination: dest._id }).sort({ rating: -1 }).lean(),
      Stay.find({ destination: dest._id, isAvailable: true }).sort({ pricePerNight: 1 }).lean(),
      TransportOption.find({ toDestination: dest._id }).sort({ samplePrice: 1 }).lean(),
    ]);

    if (args.excludeSpots?.length) {
      const excluded = args.excludeSpots.map((s) => s.toLowerCase());
      spots = spots.filter((sp) => !excluded.some((ex) => sp.name.toLowerCase().includes(ex)));
    }
    if (args.includeSpots?.length) {
      const preferred = args.includeSpots.map((s) => s.toLowerCase());
      spots.sort((a, b) => {
        const aMatch = preferred.some((p) => a.name.toLowerCase().includes(p)) ? 1 : 0;
        const bMatch = preferred.some((p) => b.name.toLowerCase().includes(p)) ? 1 : 0;
        return bMatch - aMatch;
      });
    }

    const originMatches = args.fromCity
      ? allTransports.filter(
          (t) => t.fromCity.toLowerCase() === String(args.fromCity).trim().toLowerCase()
        )
      : [];

    const itinerary = buildDayWiseItinerary({
      destination: dest,
      spots,
      stays,
      transports: originMatches.length > 0 ? originMatches : allTransports,
      fromCity: args.fromCity || 'Chennai',
      startDate: args.startDate,
      endDate: args.endDate,
      travellers: args.travellers || 2,
      totalBudget: args.totalBudget || 15000,
      pace: args.pace || 'balanced',
    });

    return {
      itinerarySummary: {
        title: itinerary.title,
        destination: dest.name,
        daysCount: itinerary.daysCount,
        nights: itinerary.nights,
        budgetTier: itinerary.budgetTier,
        selectedTransport: itinerary.selectedTransport
          ? `${itinerary.selectedTransport.mode} (${itinerary.selectedTransport.operator}) — ₹${itinerary.selectedTransport.samplePrice}/pax (Sample price)`
          : 'None',
        selectedStay: itinerary.selectedStay
          ? `${itinerary.selectedStay.name} — ₹${itinerary.selectedStay.pricePerNight}/night`
          : 'None',
        budgetBreakdown: itinerary.budgetBreakdown,
        days: itinerary.days.map((d) => ({
          dayNumber: d.dayNumber,
          date: d.date,
          theme: d.theme,
          spots: d.items.map((i) => `${i.startTime} ${i.title} (₹${i.entryFee})`),
        })),
      },
      _fullItineraryPayload: itinerary,
    };
  }

  if (name === 'calculate_budget') {
    const travellers = Math.max(1, Number(args.travellers) || 2);
    const nights = Math.max(0, Number(args.nights) || 2);
    const daysCount = nights + 1;
    const dailyAllowance = Number(args.dailyFoodAndLocalAllowance || 1400) * travellers;
    const entryItems = (args.spotEntryFeesPerPerson || []).map((fee, idx) => ({
      title: `Spot ${idx + 1}`,
      entryFee: Number(fee) || 0,
    }));

    const days = Array.from({ length: daysCount }, (_, i) => ({
      dayNumber: i + 1,
      foodBudget: Math.round(dailyAllowance * 0.58),
      localTravelBudget: Math.round(dailyAllowance * 0.42),
      items: i === 0 ? entryItems : [],
    }));

    return calculateTripBudget({
      totalBudget: Number(args.totalBudget) || 15000,
      travellers,
      nights,
      selectedTransport: args.transportSamplePricePerPerson
        ? { samplePrice: Number(args.transportSamplePricePerPerson) }
        : null,
      selectedStay: args.stayPricePerNight
        ? {
            pricePerNight: Number(args.stayPricePerNight),
            maxGuestsPerRoom: Number(args.maxGuestsPerRoom) || 2,
          }
        : null,
      days,
    });
  }

  return { error: `Unknown tool: ${name}` };
}

function buildSystemInstruction(language, context) {
  const languageDirective =
    language === 'ta-IN'
      ? 'Respond clearly in Tamil (தமிழ்). Keep place names easy to read and label transit fares as "மாதிரி விலை (Sample price)".'
      : language === 'hi-IN'
        ? 'Respond clearly in Hindi (हिन्दी). Label transit fares as "सैंपल किराया (Sample price)".'
        : 'Respond clearly in concise Indian English. Label bus, train, and flight fares as "Sample price".';

  const contextNote = context?.destination
    ? `Active screen context: from="${context.fromCity || ''}", destination="${context.destination}", travellers=${context.travellers || 2}, budget=₹${context.totalBudget || ''}.`
    : '';

  return [
    'You are TripMate AI, a warm, grounded Indian travel planner assistant.',
    languageDirective,
    'STRICT PRICING RULE: NEVER invent, guess, or recall hotel prices, transit fares, or spot entry fees from memory.',
    'ALWAYS call the provided database tools (`search_destinations`, `search_transport_and_stays`, `build_or_edit_itinerary`, `calculate_budget`) to obtain real figures from MongoDB.',
    'If a destination or route is missing from the database, state that honestly and suggest available catalog destinations from `search_destinations`.',
    'Keep responses concise (3-6 sentences or compact bullets) so they work cleanly with voice text-to-speech.',
    contextNote,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function runTripMateAgent({ message, language = 'en-IN', history = [], context }) {
  if (!isGeminiConfigured()) {
    throw new AppError(
      'GEMINI_API_KEY is not configured in server/.env.',
      503,
      'GEMINI_NOT_CONFIGURED'
    );
  }

  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  const contents = [
    ...history.map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.text }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const toolsUsed = new Set();
  let latestItinerary = null;

  try {
    let response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: buildSystemInstruction(language, context),
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      },
    });

    let rounds = 0;
    while (response.functionCalls?.length && rounds < 5) {
      rounds += 1;
      const modelContent = response.candidates?.[0]?.content;
      if (modelContent) {
        contents.push(modelContent);
      }

      const functionResponseParts = [];
      for (const call of response.functionCalls) {
        toolsUsed.add(call.name);
        let result;
        try {
          result = await executeAiTool(call.name, call.args || {});
          if (result?._fullItineraryPayload) {
            latestItinerary = result._fullItineraryPayload;
            const { _fullItineraryPayload, ...cleanSummary } = result;
            result = cleanSummary;
          }
        } catch (toolErr) {
          result = { error: toolErr.message };
        }

        functionResponseParts.push({
          functionResponse: {
            ...(call.id ? { id: call.id } : {}),
            name: call.name,
            response: { output: result },
          },
        });
      }

      contents.push({ role: 'user', parts: functionResponseParts });

      response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildSystemInstruction(language, context),
          tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
        },
      });
    }

    return {
      reply:
        response.text?.trim() ||
        'I checked the TripMate catalog, but could not generate a summary response.',
      toolsUsed: Array.from(toolsUsed),
      itinerary: latestItinerary,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      `Gemini AI request failed: ${error.message}`,
      502,
      'GEMINI_API_ERROR'
    );
  }
}
