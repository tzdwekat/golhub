import { getUserCity, setUserCity } from './storage';

const CITY_SLUG_MAP: Record<string, string> = {
  // Host cities
  'dallas': 'dallas',
  'arlington': 'dallas',
  'fort worth': 'dallas',
  'houston': 'houston',
  'los angeles': 'los-angeles',
  'inglewood': 'los-angeles',
  'santa monica': 'los-angeles',
  'new york': 'new-york',
  'east rutherford': 'new-york',
  'newark': 'new-york',
  'jersey city': 'new-york',
  'miami': 'miami',
  'miami gardens': 'miami',
  'atlanta': 'atlanta',
  'seattle': 'seattle',
  'san francisco': 'san-francisco',
  'santa clara': 'san-francisco',
  'san jose': 'san-francisco',
  'boston': 'boston',
  'foxborough': 'boston',
  'cambridge': 'boston',
  'philadelphia': 'philadelphia',
  'kansas city': 'kansas-city',
  'overland park': 'kansas-city',
  'vancouver': 'vancouver',
  'toronto': 'toronto',
  'mexico city': 'mexico-city',
  'guadalajara': 'guadalajara',
  'zapopan': 'guadalajara',
  'monterrey': 'monterrey',
  // Major US metros
  'chicago': 'chicago',
  'denver': 'denver',
  'portland': 'portland',
  'austin': 'austin',
  'nashville': 'nashville',
  'charlotte': 'charlotte',
  'minneapolis': 'minneapolis',
  'phoenix': 'phoenix',
  'san diego': 'san-diego',
  'detroit': 'detroit',
  'orlando': 'orlando',
  'tampa': 'tampa',
  'raleigh': 'raleigh',
  'pittsburgh': 'pittsburgh',
  'salt lake city': 'salt-lake-city',
  'las vegas': 'las-vegas',
  'st. louis': 'st-louis',
  'st louis': 'st-louis',
  'new orleans': 'new-orleans',
  'memphis': 'memphis',
};

interface NominatimResult {
  address: {
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

function cityToSlug(rawCity: string): string | null {
  const normalized = rawCity.toLowerCase().trim();
  for (const [key, slug] of Object.entries(CITY_SLUG_MAP)) {
    if (normalized.includes(key)) return slug;
  }
  return null;
}

async function reverseGeocode(lat: number, lon: number): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en', 'User-Agent': 'GolHub/1.0' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as NominatimResult;
    const city =
      data.address.city ||
      data.address.town ||
      data.address.village ||
      data.address.county ||
      '';
    return city ? cityToSlug(city) : null;
  } catch {
    return null;
  }
}

export async function resolveUserCity(): Promise<string | null> {
  // Return cached city immediately
  const cached = getUserCity();
  if (cached) return cached;

  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const slug = await reverseGeocode(
          position.coords.latitude,
          position.coords.longitude
        );
        if (slug) {
          setUserCity(slug);
          resolve(slug);
        } else {
          resolve(null);
        }
      },
      () => {
        resolve(null);
      },
      { timeout: 8000, maximumAge: 300000 }
    );
  });
}
