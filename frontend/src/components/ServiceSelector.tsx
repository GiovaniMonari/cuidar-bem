'use client';

import { useState, useEffect, useMemo } from 'react';
import { api } from '@/services/api';
import { ServiceType, CaregiverServicePrice } from '@/types';
import {
  Heart,
  Accessibility,
  Stethoscope,
  Clock,
  Car,
  Moon,
  Building,
  Brain,
  Bed,
  Syringe,
  Users,
  Check,
  Loader2,
  Tag,
  Percent,
  Timer,
  Calendar,
  CalendarDays,
  AlertCircle,
} from 'lucide-react';

const SERVICE_ICONS: Record<string, any> = {
  heart: Heart,
  accessibility: Accessibility,
  stethoscope: Stethoscope,
  clock: Clock,
  car: Car,
  moon: Moon,
  hospital: Building,
  brain: Brain,
  bed: Bed,
  syringe: Syringe,
  'heart-handshake': Users,
};

const DURATION_ICONS: Record<string, any> = {
  '1h': Timer,
  '2h': Timer,
  turno: Clock,
  diaria: Calendar,
  noite: Moon,
  '24h': Calendar,
  semanal: CalendarDays,
  semanal_noite: CalendarDays,
  mensal: CalendarDays,
  mensal_noite: CalendarDays,
};

interface ServiceSelectorProps {
  caregiverPrices?: CaregiverServicePrice[];
  defaultPrice?: number;
  onSelect: (data: {
    serviceType: string;
    serviceName: string;
    durationKey: string;
    durationLabel: string;
    durationHours: number;
    pricePerHour: number;
    totalAmount: number;
    discount: number;
  }) => void;
}

export function ServiceSelector({
  caregiverPrices = [],
  defaultPrice = 50,
  onSelect,
}: ServiceSelectorProps) {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<any | null>(null);
  const [calculation, setCalculation] = useState<any | null>(null);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const data = await api.getServiceTypes();
        setServices(data);
      } catch (error) {
        console.error('Erro ao carregar serviços:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const availableCaregiverServices = useMemo(() => {
    return caregiverPrices.filter((item) => item.isAvailable);
  }, [caregiverPrices]);

  const availableServiceKeys = useMemo(() => {
    return availableCaregiverServices.map((item) => item.serviceKey);
  }, [availableCaregiverServices]);

  const filteredServices = useMemo(() => {
    if (!services.length) return [];

    // só mostra os serviços realmente habilitados pelo cuidador
    return services.filter((service) => availableServiceKeys.includes(service.key));
  }, [services, availableServiceKeys]);

  const getCaregiverPrice = (serviceKey: string) => {
    const found = caregiverPrices.find(
      (item) => item.serviceKey === serviceKey && item.isAvailable,
    );
    return found?.pricePerHour ?? null;
  };

  const groupedServices = useMemo(() => {
    return filteredServices.reduce((acc, service) => {
      if (!acc[service.category]) acc[service.category] = [];
      acc[service.category].push(service);
      return acc;
    }, {} as Record<string, ServiceType[]>);
  }, [filteredServices]);

  const categoryLabels: Record<string, { label: string; icon: any }> = {
    idoso: { label: 'Cuidado de Idosos', icon: Heart },
    pcd: { label: 'Cuidado para PcD', icon: Accessibility },
    enfermagem: { label: 'Enfermagem', icon: Stethoscope },
    acompanhamento: { label: 'Acompanhamento', icon: Car },
  };

  const handleSelectService = (service: ServiceType) => {
    setSelectedService(service);
    setSelectedDuration(null);
    setCalculation(null);
  };

  const handleSelectDuration = async (duration: any) => {
    if (!selectedService) return;

    const caregiverPrice = getCaregiverPrice(selectedService.key);
    if (!caregiverPrice) {
      alert('Este cuidador não definiu preço para este serviço.');
      return;
    }

    setSelectedDuration(duration);
    setCalculating(true);

    try {
      const result = await api.calculateServicePrice(
        selectedService.key,
        duration.key,
        caregiverPrice,
      );

      setCalculation(result);

      onSelect({
        serviceType: selectedService.key,
        serviceName: selectedService.name,
        durationKey: duration.key,
        durationLabel: duration.label,
        durationHours: result.hours,
        pricePerHour: result.pricePerHour,
        totalAmount: result.totalAmount,
        discount: result.discount,
      });
    } catch (error) {
      console.error('Erro ao calcular preço:', error);
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (filteredServices.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-yellow-800">
            Nenhum serviço configurado
          </p>
          <p className="text-sm text-yellow-700 mt-1">
            Este cuidador ainda não configurou os serviços e preços disponíveis.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step 1 */}
      <div>
        <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <span className="bg-primary-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold">
            1
          </span>
          Tipo de Serviço
        </h3>

        <div className="space-y-4">
          {Object.entries(groupedServices).map(([category, categoryServices]) => {
            const catInfo = categoryLabels[category] || { label: category, icon: Heart };
            const CatIcon = catInfo.icon;

            return (
              <div key={category}>
                <h4 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                  <CatIcon className="w-4 h-4" />
                  {catInfo.label}
                </h4>

                <div className="grid gap-2">
                  {categoryServices.map((service) => {
                    const Icon = SERVICE_ICONS[service.icon] || Heart;
                    const price = getCaregiverPrice(service.key);
                    const isSelected = selectedService?.key === service.key;

                    return (
                      <button
                        key={service.key}
                        type="button"
                        onClick={() => handleSelectService(service)}
                        className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                          isSelected
                            ? 'border-primary-500 bg-primary-50 shadow-md'
                            : 'border-border hover:border-input bg-card hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`p-2.5 rounded-xl flex-shrink-0 ${
                              isSelected ? 'bg-primary-100' : 'bg-sand-100'
                            }`}
                          >
                            <Icon
                              className={`w-5 h-5 ${
                                isSelected ? 'text-primary-600' : 'text-muted-foreground'
                              }`}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h5 className="font-semibold text-foreground text-sm">
                                {service.name}
                              </h5>

                              <span className="text-primary-600 font-bold text-sm flex-shrink-0">
                                {price !== null ? `R$ ${price}/h` : 'Sem preço'}
                              </span>
                            </div>

                            <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                              {service.description}
                            </p>
                          </div>

                          {isSelected && (
                            <Check className="w-5 h-5 text-primary-600 flex-shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 2 */}
      {selectedService && (
        <div className="animate-fade-in">
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="bg-primary-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold">
              2
            </span>
            Duração do Atendimento
          </h3>

          <div className="bg-sand-50 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-primary-600" />
              <span className="font-semibold text-foreground text-sm">
                {selectedService.name}
              </span>
            </div>

            {selectedService.includes?.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-muted-foreground mb-2">O que está incluído:</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {selectedService.includes.map((item, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <Check className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-2">
            {selectedService.durations.map((duration: any) => {
              const caregiverPrice = getCaregiverPrice(selectedService.key) || defaultPrice;
              const baseTotal = caregiverPrice * duration.hours;
              const discountAmount = baseTotal * (1 - duration.multiplier);
              const finalPrice = baseTotal - discountAmount;
              const discountPercent = Math.round((1 - duration.multiplier) * 100);
              const isSelected = selectedDuration?.key === duration.key;
              const DurationIcon = DURATION_ICONS[duration.key] || Clock;

              return (
                <button
                  key={duration.key}
                  type="button"
                  onClick={() => handleSelectDuration(duration)}
                  disabled={calculating}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all relative ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50 shadow-md'
                      : 'border-border hover:border-input bg-card hover:shadow-sm'
                  } ${calculating ? 'opacity-50' : ''}`}
                >
                  {discountPercent > 0 && (
                    <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                      <Percent className="w-3 h-3" />
                      {discountPercent}% OFF
                    </span>
                  )}

                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl flex-shrink-0 ${
                        isSelected ? 'bg-primary-100' : 'bg-sand-100'
                      }`}
                    >
                      <DurationIcon
                        className={`w-5 h-5 ${
                          isSelected ? 'text-primary-600' : 'text-muted-foreground'
                        }`}
                      />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">
                          {duration.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({duration.hours}h)
                        </span>
                      </div>

                      {duration.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {duration.description}
                        </p>
                      )}
                    </div>

                    <div className="text-right flex-shrink-0">
                      {discountPercent > 0 && (
                        <span className="text-xs text-muted-foreground line-through block">
                          R$ {baseTotal.toFixed(0)}
                        </span>
                      )}
                      <span className="text-primary-600 font-bold">
                        R$ {finalPrice.toFixed(0)}
                      </span>
                    </div>

                    {isSelected && (
                      <Check className="w-5 h-5 text-primary-600 flex-shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3 - resumo */}
      {calculation && (
        <div className="animate-fade-in bg-gradient-to-br from-primary-50 to-accent-50 rounded-xl p-5 border border-primary-200">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <span className="bg-green-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">
              ✓
            </span>
            Resumo do Serviço
          </h3>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Serviço</span>
              <span className="font-medium text-foreground">{calculation.service.name}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Duração</span>
              <span className="font-medium text-foreground">{calculation.duration.label}</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Horas totais</span>
              <span className="font-medium text-foreground">{calculation.hours}h</span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Valor/hora do cuidador</span>
              <span className="font-medium text-foreground">
                R$ {calculation.pricePerHour.toFixed(2)}
              </span>
            </div>

            {calculation.discount > 0 && (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-muted-foreground">
                    R$ {calculation.baseTotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-green-600">
                  <span className="flex items-center gap-1">
                    <Percent className="w-3 h-3" />
                    Desconto
                  </span>
                  <span className="font-medium">- R$ {calculation.discount.toFixed(2)}</span>
                </div>
              </>
            )}

            <div className="border-t border-primary-200 pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-foreground text-lg">Total</span>
                <span className="font-bold text-2xl text-primary-600">
                  R$ {calculation.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}