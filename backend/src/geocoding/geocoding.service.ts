import { Injectable, HttpException, HttpStatus, Inject, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../redis/redis.constants';

@Injectable()
export class GeocodingService {
  private readonly logger = new Logger(GeocodingService.name);
  private readonly NOMINATIM_URL = 'https://nominatim.openstreetmap.org';
  
  // 🔄 CONFIGURAÇÃO DO CACHE NO REDIS
  private readonly CACHE_TTL_SECONDS = 60 * 60; // 1 hora em segundos (0.1.1)
  
  // ⬇️ Rate limiting interno (Mantido por instância)
  private lastRequestTime = 0;
  private readonly MIN_REQUEST_INTERVAL = 1100; // 1.1 segundos entre requisições

  constructor(
    // Injeta o cliente ioredis que consolidamos nas etapas anteriores
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  // ⬇️ Aguardar rate limit
  private async fetchNominatim(url: string): Promise<Response> {
    const maxRetries = 2;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      await this.waitForRateLimit();

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'CuidarBem/1.0 (contact@cuidarbem.com)',
          'Accept-Language': 'pt-BR,pt',
        },
        signal: AbortSignal.timeout(10000),
      });

      if (response.status !== 429 || attempt === maxRetries) {
        return response;
      }

      const retryAfter = Number(response.headers.get('retry-after'));
      const delay = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter * 1000, 10000)
        : 2000 * (attempt + 1);

      this.logger.warn(`Nominatim limitou a requisição. Nova tentativa em ${delay}ms.`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }

    throw new Error('Não foi possível consultar o serviço de geolocalização');
  }

  private async waitForRateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.MIN_REQUEST_INTERVAL) {
      const waitTime = this.MIN_REQUEST_INTERVAL - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
  }

  // ⬇️ AUXILIAR: Buscar dados estruturados do Redis
  private async getFromRedisCache(key: string): Promise<any | null> {
    try {
      const cached = await this.redis.get(key);
      if (cached) {
        this.logger.log(`📦 Cache hit (Redis): ${key}`);
        return JSON.parse(cached);
      }
    } catch (error: any) {
      this.logger.error(`Falha ao ler cache do Redis para a chave ${key}: ${error.message}`);
    }
    return null;
  }

  // ⬇️ AUXILIAR: Salvar dados com expiração nativa no Redis
  private async saveToRedisCache(key: string, data: any): Promise<void> {
    try {
      // Salva a string JSON definindo o TTL usando a flag 'EX' (0.1.1)
      await this.redis.set(
        key,
        JSON.stringify(data),
        'EX',
        this.CACHE_TTL_SECONDS
      );
    } catch (error: any) {
      this.logger.error(`Falha ao salvar cache no Redis para a chave ${key}: ${error.message}`);
    }
  }

  private async geocodeCandidates(queries: string[]) {
    const uniqueQueries = Array.from(
      new Set(queries.map((query) => query.trim()).filter(Boolean)),
    );

    for (const query of uniqueQueries) {
      const results = await this.searchAddress(query);
      if (Array.isArray(results) && results.length > 0) {
        return results[0];
      }
    }

    return null;
  }

  async searchAddress(query: string) {
    if (!query || query.trim().length < 3) {
      return [];
    }

    const cacheKey = `cuidarbem:geocoding:search:${query.trim().toLowerCase()}`;
    
    // Verificar cache distribuído primeiro
    const cached = await this.getFromRedisCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const params = new URLSearchParams({
        format: 'json',
        addressdetails: '1',
        countrycodes: 'br',
        limit: '5',
        q: query.trim(),
      });

      this.logger.log(`Nominatim search: ${query}`);
      const response = await this.fetchNominatim(`${this.NOMINATIM_URL}/search?${params}`);

      if (!response.ok) {
        throw new Error(`Nominatim API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Salvar no Redis
      await this.saveToRedisCache(cacheKey, data);
      
      return data;
    } catch (error: any) {
      console.error('Erro ao buscar endereço:', error.message);
      return [];
    }
  }

  async reverseGeocode(lat: number, lon: number) {
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      throw new HttpException(
        'Coordenadas inválidas',
        HttpStatus.BAD_REQUEST,
      );
    }

    const cacheKey = `cuidarbem:geocoding:reverse:${lat.toFixed(4)},${lon.toFixed(4)}`;
    const cached = await this.getFromRedisCache(cacheKey);
    if (cached) return cached;

    try {
      const params = new URLSearchParams({
        format: 'jsonv2',
        lat: lat.toString(),
        lon: lon.toString(),
        addressdetails: '1',
        'accept-language': 'pt-BR,pt',
      });

      const response = await this.fetchNominatim(`${this.NOMINATIM_URL}/reverse?${params}`);
      if (!response.ok) {
        throw new Error(`Nominatim API error: ${response.status}`);
      }

      const data = await response.json();
      if (!data || !data.address) {
        this.logger.warn('Nominatim não encontrou um endereço para as coordenadas informadas.');
        return null;
      }

      // O Nominatim varia o campo da cidade conforme o tipo de município.
      // Padronizamos a resposta sem remover os campos originais.
      const address = data.address;
      const city =
        address.city ||
        address.town ||
        address.village ||
        address.municipality ||
        address.city_district ||
        address.county ||
        '';
      const state = address.state || address.state_district || '';

      const result = {
        ...data,
        address: {
          ...address,
          city,
          state,
          state_code: address['ISO3166-2-lvl4']?.split('-').pop() || '',
        },
      };

      await this.saveToRedisCache(cacheKey, result);
      return result;
    } catch (error: any) {
      this.logger.error(`Erro ao buscar coordenadas: ${error.message}`);
      return null;
    }
  }

  async searchByCEP(cep: string) {
    const cleanCEP = cep.replace(/\D/g, '');

    if (cleanCEP.length !== 8) {
      throw new HttpException('CEP inválido', HttpStatus.BAD_REQUEST);
    }

    const cacheKey = `cuidarbem:geocoding:cep:${cleanCEP}`;
    
    // Verificar cache distribuído primeiro
    const cached = await this.getFromRedisCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);

      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'Não foi possível ler o body');
        console.error(
          `Erro HTTP ViaCEP (${response.status} ${response.statusText}): ${errorBody.slice(0, 500)}`,
        );
        throw new Error('Erro ao buscar CEP');
      }

      const data = await response.json();

      if (data.erro) {
        throw new HttpException('CEP não encontrado', HttpStatus.NOT_FOUND);
      }

      const geocoded = await this.geocodeCandidates([
        `${cleanCEP}, Brasil`,
        `${data.logradouro || ''}, ${data.localidade}, ${data.uf}, Brasil`,
        `${data.logradouro || ''}, ${data.bairro || ''}, ${data.localidade}, ${data.uf}, Brasil`,
        `${data.bairro || ''}, ${data.localidade}, ${data.uf}, Brasil`,
      ]);

      const result = {
        display_name: `${data.logradouro || ''}, ${data.bairro || ''}, ${data.localidade} - ${data.uf}, ${cleanCEP}, Brasil`.replace(/^, /, ''),
        address: {
          road: data.logradouro || '',
          suburb: data.bairro || '',
          city: data.localidade,
          state: data.uf,
          postcode: cleanCEP,
          country: 'Brasil',
         },
        lat: geocoded?.lat || '',
        lon: geocoded?.lon || '',
        cep: cleanCEP,
        logradouro: data.logradouro || '',
        bairro: data.bairro || '',
        localidade: data.localidade,
        uf: data.uf,
      };

      await this.saveToRedisCache(cacheKey, result);
      
      return result;
    } catch (error: any) {
      if (error instanceof HttpException) {
        throw error;
      }
      console.error('Erro ao buscar CEP:', error.message);
      throw new HttpException(
        'Erro ao buscar CEP',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
