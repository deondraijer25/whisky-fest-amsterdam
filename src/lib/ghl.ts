// src/lib/ghl.ts
// GoHighLevel (GHL) API Client & Cache Layer for Festival Websites (Amsterdam)
import { TICKETS_AMSTERDAM, type TicketItem } from '../data/ticketsAmsterdam';
import { EXHIBITORS_AMSTERDAM, type ExhibitorItem } from '../data/standhoudersAmsterdam';

const GHL_API_BASE = 'https://services.leadconnectorhq.com';
const GHL_API_KEY = process.env.GHL_API_KEY || import.meta.env?.GHL_API_KEY || 'pit-150d6114-ac2c-4cf7-9d5c-ffc20499c790';
const GHL_LOCATION_ID = process.env.GHL_LOCATION_ID || import.meta.env?.GHL_LOCATION_ID || '1OZ9uxIBFoxwbheVC5iN';

// Custom Object Schema Keys as registered in GHL
const GHL_TICKETS_OBJECT_KEY = 'custom_objects.festival_tickets';
const GHL_STANDS_OBJECT_KEY = 'custom_objects.festival_standhouders';

// In-memory Cache per city (5 seconds TTL for fast live updates)
const ticketsCache: Record<string, { data: TicketItem[]; timestamp: number }> = {};
const standsCache: Record<string, { data: ExhibitorItem[]; timestamp: number }> = {};
const CACHE_TTL_MS = 5 * 1000;

export function invalidateGhlCache(city?: string) {
  if (city) {
    delete ticketsCache[city];
    delete standsCache[city];
  } else {
    Object.keys(ticketsCache).forEach(k => delete ticketsCache[k]);
    Object.keys(standsCache).forEach(k => delete standsCache[k]);
  }
}

/**
 * Helper to parse boolean from GHL (supports boolean or "Ja"/"Nee" / "true"/"false")
 */
function parseGhlBoolean(val: any): boolean {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase();
    return s === 'ja' || s === 'true' || s === '1' || s === 'yes';
  }
  return Boolean(val);
}

const CATEGORY_ORDER: Record<string, number> = {
  entree: 1,
  botteling: 2,
  masterclass: 3,
  warehouse: 4,
  tram: 5,
  trail: 6,
  vatenmaken: 7
};

const DAY_ORDER: Record<string, number> = {
  vrijdag: 1,
  zaterdag: 2,
  zondag: 3,
  all: 4
};

function sortTickets(ticketsList: TicketItem[]): TicketItem[] {
  return ticketsList.sort((a, b) => {
    const catA = CATEGORY_ORDER[a.category] || 99;
    const catB = CATEGORY_ORDER[b.category] || 99;
    if (catA !== catB) return catA - catB;

    if (a.category === 'entree' && b.category === 'entree') {
      const isVipA = a.title.toLowerCase().includes('vip') ? 0 : 1;
      const isVipB = b.title.toLowerCase().includes('vip') ? 0 : 1;
      if (isVipA !== isVipB) return isVipA - isVipB;
    }

    const dayA = DAY_ORDER[a.day] || 99;
    const dayB = DAY_ORDER[b.day] || 99;
    if (dayA !== dayB) return dayA - dayB;

    const timeA = a.time ? (a.time.match(/(\d{1,2}:\d{2})/) ? a.time.match(/(\d{1,2}:\d{2})/)![1] : a.time) : '';
    const timeB = b.time ? (b.time.match(/(\d{1,2}:\d{2})/) ? b.time.match(/(\d{1,2}:\d{2})/)![1] : b.time) : '';
    if (timeA && timeB && timeA !== timeB) return timeA.localeCompare(timeB);

    return a.title.localeCompare(b.title);
  });
}

function sortStandhouders(standsList: ExhibitorItem[]): ExhibitorItem[] {
  return standsList.sort((a, b) => {
    if (a.id === 'O') return -1;
    if (b.id === 'O') return 1;
    const numA = parseInt(a.id, 10);
    const numB = parseInt(b.id, 10);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    if (!isNaN(numA)) return -1;
    if (!isNaN(numB)) return 1;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Fetch tickets from GHL Custom Object with automatic fallback to local dataset.
 * @param city - 'amsterdam' | 'gent' | 'den_haag'
 */
export async function getTickets(city: string = 'amsterdam'): Promise<TicketItem[]> {
  const normalizedCity = city.toLowerCase().replace('-', '_');
  const now = Date.now();
  const cached = ticketsCache[normalizedCity];

  if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return cached.data;
  }

  if (!GHL_API_KEY) {
    return TICKETS_AMSTERDAM;
  }

  try {
    const url = `${GHL_API_BASE}/objects/${GHL_TICKETS_OBJECT_KEY}/records/search`;
    let records: any[] = [];

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GHL_API_KEY}`,
          'Version': '2021-07-28',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          locationId: GHL_LOCATION_ID,
          page: 1,
          pageLimit: 250,
          filters: [{ field: 'properties.festival_city', operator: 'eq', value: normalizedCity }],
          searchAfter: []
        })
      });

      if (response.ok) {
        const json = await response.json();
        records = json.customObjectRecords || json.records || [];
      }
    } catch (filterErr) {
      console.warn(`[GHL API] Filtered tickets fetch for ${city} encountered error:`, filterErr);
    }

    // Resilient fallback: fetch all records and filter in-memory by festival_city
    if (!Array.isArray(records) || records.length === 0) {
      try {
        const fallbackRes = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${GHL_API_KEY}`,
            'Version': '2021-07-28',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            locationId: GHL_LOCATION_ID,
            page: 1,
            pageLimit: 250,
            searchAfter: []
          })
        });
        if (fallbackRes.ok) {
          const fallbackJson = await fallbackRes.json();
          const allRecs = fallbackJson.customObjectRecords || fallbackJson.records || [];
          records = allRecs.filter((r: any) => {
            const p = r.properties || r;
            const c = String(p.festival_city || p.festival_slug || '').toLowerCase().trim();
            return c === normalizedCity || c.includes(normalizedCity);
          });
        }
      } catch (fbErr) {
        console.warn(`[GHL API] Fallback tickets fetch for ${city} failed:`, fbErr);
      }
    }

    if (!Array.isArray(records) || records.length === 0) {
      return TICKETS_AMSTERDAM;
    }

    const filteredRecords = records.filter((r: any) => {
      const p = r.properties || r;
      const title = (p.title || '').toLowerCase().trim();
      const slug = (p.festival_slug || '').toLowerCase().trim();
      const badge = (p.status_badge || '').toLowerCase().trim();
      if (badge === 'hidden' || badge === 'concept' || badge === 'draft') return false;
      if (title.includes('programma volgt') || title.includes('nog niet bekend') || title.includes('nog niet live')) return false;
      if (title.includes('test') || title.includes('concept') || title.includes('draft') || title.includes('sophie')) return false;
      if (slug.includes('test') || slug.includes('concept') || slug.includes('draft')) return false;
      return true;
    });

    const parsedTickets: TicketItem[] = filteredRecords.map((r: any, idx: number) => {
      const p = r.properties || r;
      const isSoldOut = parseGhlBoolean(p.is_sold_out);
      const capacity = parseInt(p.capacity, 10) || 0;
      const sold = parseInt(p.sold, 10) || 0;
      const effectiveSoldOut = isSoldOut || (capacity > 0 && sold >= capacity);

      const rawBadge = String(p.status_badge || '').toLowerCase().trim();
      const isComingSoon = rawBadge === 'comingsoon' || rawBadge === 'coming-soon' || rawBadge === 'coming_soon';

      let statusBadge: 'sold-out' | 'limited' | 'popular' | 'selling-fast' | 'coming-soon' | undefined = undefined;
      if (effectiveSoldOut) {
        statusBadge = 'sold-out';
      } else if (isComingSoon) {
        statusBadge = 'coming-soon';
      } else if (rawBadge && rawBadge !== 'none') {
        statusBadge = rawBadge === 'sold_out' ? 'sold-out' : (rawBadge === 'selling_fast' ? 'selling-fast' : rawBadge as any);
      }

      const bookingType = p.booking_type === 'enkel_met_entree' || p.booking_type === 'Enkel i.c.m. entreeticket'
        ? 'Enkel i.c.m. entreeticket'
        : 'Vrij te boeken voor iedereen';

      const rawCat = String(p.category || 'entree').toLowerCase().trim();
      const normCat = rawCat === 'special' ? 'botteling' : rawCat;

      return {
        id: r.id || `ghl-ticket-${idx}`,
        row: idx + 1,
        title: (p.title || 'Ticket').replace(/\s*(?:1[0-9]|2[0-3]):[0-5][0-9]\s*[-–—]\s*(?:1[0-9]|2[0-3]):[0-5][0-9]\s*(?:uur)?/gi, '').trim(),
        price: typeof p.price === 'number' ? p.price : (parseFloat(p.price) || parseFloat(p.ticket_price) || 0),
        date: String(p.date_label || 'Zaterdag 16 Jan 2027').replace(/\b2026\b/g, '2027'),
        time: p.time_label || 'Tijd volgt',
        day: (() => {
          const rawDay = String(p.day || '').toLowerCase().trim();
          if (rawDay && rawDay !== 'all') return rawDay as any;
          const dl = String(p.date_label || '').toLowerCase();
          if (dl.includes('vrijdag')) return 'vrijdag';
          if (dl.includes('zaterdag')) return 'zaterdag';
          if (dl.includes('zondag')) return 'zondag';
          return 'all';
        })(),
        daypart: (() => {
          const rawDp = String(p.daypart || '').toLowerCase().trim();
          if (rawDp && rawDp !== 'all') return rawDp as any;
          const tl = String(p.time_label || '');
          const hm = tl.match(/(\d{1,2}):\d{2}/);
          if (hm) {
            const sh = parseInt(hm[1], 10);
            if (sh < 12) return 'ochtend';
            if (sh < 18) return 'middag';
            return 'avond';
          }
          return 'all';
        })(),
        category: normCat as any,
        categoryName: normCat === 'botteling' ? 'Festival Botteling' : (normCat.charAt(0).toUpperCase() + normCat.slice(1)),
        bookingType: bookingType,
        location: p.location || 'De Hallen Amsterdam',
        capacity: capacity,
        sold: sold,
        isSoldOut: effectiveSoldOut,
        isLowStock: capacity > 0 && (capacity - sold <= 10) && !effectiveSoldOut,
        bookingDisabled: isComingSoon || undefined,
        status: statusBadge,
        statusText: isComingSoon ? 'Binnenkort bekend' : (effectiveSoldOut ? 'Uitverkocht' : undefined),
        description: p.ticket_description || p.description || '',
        extra: p.ticket_description || p.description || '',
        ambassadorName: p.ambassador_name || undefined,
        ambassadorTitle: p.ambassador_title || undefined,
        ambassadorBio: p.ambassador_bio || undefined,
        tastingLineup: p.tasting_lineup
          ? (Array.isArray(p.tasting_lineup) ? p.tasting_lineup : String(p.tasting_lineup).split(/[\n,]+/).map((s: string) => s.trim()).filter(Boolean))
          : undefined
      };
    });

    // Deduplicate identical ticket slots (prefer record with sold > 0, then explicit status like coming-soon/sold-out)
    const statusPriority = (t: TicketItem) => {
      if (t.isSoldOut || t.status === 'sold-out') return 3;
      if (t.status === 'coming-soon' || t.bookingDisabled) return 2;
      if (t.status) return 1;
      return 0;
    };
    const dedupMap = new Map<string, TicketItem>();
    for (const t of parsedTickets) {
      const key = `${t.category}|${t.title.toLowerCase().replace(/[^a-z0-9]/g, '')}|${t.day}|${(t.time || '').replace(/\s+/g, '')}`;
      const existing = dedupMap.get(key);
      if (!existing || t.sold > existing.sold || (t.sold === existing.sold && statusPriority(t) > statusPriority(existing))) {
        dedupMap.set(key, t);
      }
    }

    const sortedTickets = sortTickets(Array.from(dedupMap.values()));
    ticketsCache[normalizedCity] = { data: sortedTickets, timestamp: now };
    return sortedTickets;
  } catch (err) {
    console.error(`[GHL API] Error fetching tickets for ${city}:`, err);
    return TICKETS_AMSTERDAM;
  }
}

/**
 * Fetch standhouders from GHL Custom Object with automatic fallback to local dataset.
 * @param city - 'amsterdam' | 'gent' | 'den_haag'
 */
export async function getStandhouders(city: string = 'amsterdam'): Promise<ExhibitorItem[]> {
  const normalizedCity = city.toLowerCase().replace('-', '_');
  const now = Date.now();
  const cached = standsCache[normalizedCity];

  if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return cached.data;
  }

  if (!GHL_API_KEY) {
    return EXHIBITORS_AMSTERDAM;
  }

  try {
    const url = `${GHL_API_BASE}/objects/${GHL_STANDS_OBJECT_KEY}/records/search`;
    let records: any[] = [];

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GHL_API_KEY}`,
          'Version': '2021-07-28',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          locationId: GHL_LOCATION_ID,
          page: 1,
          pageLimit: 250,
          filters: [{ field: 'properties.festival_city', operator: 'eq', value: normalizedCity }],
          searchAfter: []
        })
      });

      if (response.ok) {
        const json = await response.json();
        records = json.customObjectRecords || json.records || [];
      }
    } catch (filterErr) {
      console.warn(`[GHL API] Filtered standhouders fetch for ${city} encountered error:`, filterErr);
    }

    if (!Array.isArray(records) || records.length === 0) {
      try {
        const fallbackRes = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${GHL_API_KEY}`,
            'Version': '2021-07-28',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            locationId: GHL_LOCATION_ID,
            page: 1,
            pageLimit: 250,
            searchAfter: []
          })
        });
        if (fallbackRes.ok) {
          const fallbackJson = await fallbackRes.json();
          const allRecs = fallbackJson.customObjectRecords || fallbackJson.records || [];
          records = allRecs.filter((r: any) => {
            const p = r.properties || r;
            const c = String(p.festival_city || p.festival_slug || '').toLowerCase().trim();
            return c === normalizedCity || c.includes(normalizedCity);
          });
        }
      } catch (fbErr) {
        console.warn(`[GHL API] Fallback standhouders fetch for ${city} failed:`, fbErr);
      }
    }

    if (!Array.isArray(records) || records.length === 0) {
      return EXHIBITORS_AMSTERDAM;
    }

    const parsedStandhouders: ExhibitorItem[] = records.map((r: any) => {
      const p = r.properties || r;
      const rawBrands = p.brands || '';
      const brandsList = Array.isArray(rawBrands)
        ? rawBrands
        : String(rawBrands).split(',').map(b => b.trim()).filter(Boolean);

      const standName = p.name || 'Standhouder';
      const isAvailable = parseGhlBoolean(p.is_available) || standName.toLowerCase().includes('nog te verkopen');
      const isNotOnMap = parseGhlBoolean(p.is_not_on_map);

      return {
        id: String(p.stand_id || r.id),
        name: standName,
        category: p.category || 'world',
        brands: brandsList,
        description: p.stand_description || p.description || '',
        isNotOnMap: isNotOnMap,
        hall: p.hall || (isNotOnMap ? 'Niet op plattegrond' : 'Studio 2'),
        isAvailable: isAvailable || undefined
      };
    });

    // GHL is the single source of truth whenever records are returned (do not resurrect deleted fallback stands)
    const fallbackById = new Map(EXHIBITORS_AMSTERDAM.map(e => [e.id, e]));
    const resolvedStandhouders = parsedStandhouders.map(ge => {
      const fb = fallbackById.get(ge.id);
      return {
        ...ge,
        hall: ge.hall || fb?.hall || (ge.isNotOnMap ? 'Niet op plattegrond' : 'Studio 2')
      };
    });

    const sortedStandhouders = sortStandhouders(resolvedStandhouders);
    standsCache[normalizedCity] = { data: sortedStandhouders, timestamp: now };
    return sortedStandhouders;
  } catch (err) {
    console.error(`[GHL API] Error fetching standhouders for ${city}:`, err);
    return EXHIBITORS_AMSTERDAM;
  }
}
