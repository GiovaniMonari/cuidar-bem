'use client';

import { useRef, useState } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { addressService } from '@/services/address';

const STATE_NAME_TO_UF: Record<string, string> = {
  'acre': 'AC',
  'alagoas': 'AL',
  'amapa': 'AP',
  'amazonas': 'AM',
  'bahia': 'BA',
  'ceara': 'CE',
  'distrito federal': 'DF',
  'espirito santo': 'ES',
  'goias': 'GO',
  'maranhao': 'MA',
  'mato grosso': 'MT',
  'mato grosso do sul': 'MS',
  'minas gerais': 'MG',
  'para': 'PA',
  'paraiba': 'PB',
  'parana': 'PR',
  'pernambuco': 'PE',
  'piaui': 'PI',
  'rio de janeiro': 'RJ',
  'rio grande do norte': 'RN',
  'rio grande do sul': 'RS',
  'rondonia': 'RO',
  'roraima': 'RR',
  'santa catarina': 'SC',
  'sao paulo': 'SP',
  'sergipe': 'SE',
  'tocantins': 'TO',
};

function normalizeStateToUF(state: string, stateCode?: string): string {
  const code = stateCode?.split('-').pop()?.trim();
  if (code && /^[A-Za-z]{2}$/.test(code)) return code.toUpperCase();

  const trimmed = state.trim();
  if (/^[A-Za-z]{2}$/.test(trimmed)) return trimmed.toUpperCase();

  const normalized = trimmed
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  return STATE_NAME_TO_UF[normalized] || trimmed.toUpperCase();
}

interface Props {
  value: string;
  onChange: (data: {
    city: string;
    state: string;
    lat?: string;
    lon?: string;
  }) => void;
}

const cache = new Map<string, any[]>();

function getCity(address: any): string {
  return (
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    address.city_district ||
    address.county ||
    ''
  );
}

function getState(address: any): string {
  return address.state || address.state_district || '';
}

function normalizeResults(results: any[]) {
  const seen = new Set<string>();

  return results
    .filter((item: any) => {
      const address = item.address || {};
      const city = getCity(address);
      const state = getState(address);
      const isCityFeature = [
        'city',
        'town',
        'village',
        'municipality',
        'administrative',
      ].includes(item.type);

      if (!city || !state || !isCityFeature) return false;

      const key = `${city.toLowerCase()}|${state.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);

      return true;
    })
    .slice(0, 5);
}

export function CityAutocomplete({ value, onChange }: Props) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const lastQueryRef = useRef('');
  const requestIdRef = useRef(0);

  const formatLabel = (item: any) => {
    const address = item.address || {};
    const city = getCity(address);
    const state = getState(address);
    return `${city} - ${normalizeStateToUF(
      state,
      address['ISO3166-2-lvl4'],
    )}`;
  };

  const handleSearch = (text: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const query = text.trim();
    if (query.length < 3) {
      lastQueryRef.current = '';
      requestIdRef.current += 1;
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const normalizedQuery = query.toLocaleLowerCase('pt-BR');
    if (normalizedQuery === lastQueryRef.current) return;

    lastQueryRef.current = normalizedQuery;
    const requestId = ++requestIdRef.current;
    setSuggestions([]);

    if (cache.has(normalizedQuery)) {
      setSuggestions(cache.get(normalizedQuery)!);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await addressService.searchByText(`${query}, Brasil`);
        const filtered = normalizeResults(results);

        if (requestId !== requestIdRef.current) return;

        cache.set(normalizedQuery, filtered);
        setSuggestions(filtered);
      } catch {
        if (requestId === requestIdRef.current) setSuggestions([]);
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    }, 500);
  };

  const handleSelect = (item: any) => {
    const address = item.address || {};
    const city = getCity(address);
    const state = normalizeStateToUF(
      getState(address),
      address['ISO3166-2-lvl4'],
    );

    onChange({
      city,
      state,
      lat: item.lat,
      lon: item.lon,
    });

    setSuggestions([]);
  };

  return (
    <div className="relative">
      <label className="text-sm font-medium text-gray-700 mb-1 block">
        Cidade *
      </label>

      <div className="relative">
        <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />

        <input
          type="text"
          value={value}
          onChange={(event) => {
            handleSearch(event.target.value);
            onChange({ city: event.target.value, state: '' });
          }}
          className="input-field !pl-10 !pr-10"
          placeholder="Digite sua cidade"
          autoComplete="off"
        />

        {loading && (
          <Loader2 className="absolute right-3.5 top-3.5 w-4 h-4 animate-spin" />
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="absolute z-20 w-full mt-1 bg-white border rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((item, index) => (
            <button
              key={`${item.place_id || item.osm_id || index}`}
              type="button"
              onClick={() => handleSelect(item)}
              className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm"
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span>{formatLabel(item)}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {!loading && value.trim().length >= 3 && suggestions.length === 0 && (
        <p className="mt-1 text-xs text-gray-500">
          Nenhuma cidade encontrada. Confira o nome e tente novamente.
        </p>
      )}
    </div>
  );
}
