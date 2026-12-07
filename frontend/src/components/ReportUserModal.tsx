'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { reportUserSchema, type ReportUserFormData } from '@/validations/schemas';
import { AlertTriangle, Loader2, ShieldAlert, X } from 'lucide-react';
import { api } from '@/services/api';
import { PlatformReportReason, PlatformReportSource } from '@/types';

const REASONS: Array<{
  value: PlatformReportReason;
  label: string;
  helper: string;
}> = [
  {
    value: 'inappropriate_behavior',
    label: 'Comportamento inadequado',
    helper: 'Assédio, invasão de limites ou postura inadequada.',
  },
  {
    value: 'delay_or_no_show',
    label: 'Atraso ou não comparecimento',
    helper: 'Atrasos relevantes ou ausência no atendimento combinado.',
  },
  {
    value: 'offensive_language',
    label: 'Linguagem ofensiva',
    helper: 'Agressões verbais, ameaças ou ofensas no contato.',
  },
  {
    value: 'fraud_attempt',
    label: 'Tentativa de fraude',
    helper: 'Pedido de pagamento externo, golpe ou manipulação.',
  },
  {
    value: 'other',
    label: 'Outro',
    helper: 'Use quando o caso não se encaixar nas opções acima.',
  },
];

interface ReportUserModalProps {
  open: boolean;
  onClose: () => void;
  source: PlatformReportSource;
  bookingId?: string;
  conversationId?: string;
  reportedUserName: string;
  contextLabel: string;
  onReported?: () => void;
}

export function ReportUserModal({
  open,
  onClose,
  source,
  bookingId,
  conversationId,
  reportedUserName,
  contextLabel,
  onReported,
}: ReportUserModalProps) {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const {
    setValue,
    watch,
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = useForm<ReportUserFormData>({
    resolver: yupResolver(reportUserSchema) as any,
    mode: 'onBlur',
    defaultValues: {
      reason: 'inappropriate_behavior',
      description: '',
    },
  });

  const reason = watch('reason');

  if (!open) return null;

  const requiresDescription = reason === 'other';

  const onSubmit = async (data: ReportUserFormData) => {
    setFeedback('');
    setLoading(true);
    try {
      await api.createPlatformReport({
        source,
        bookingId,
        conversationId,
        reason: data.reason as PlatformReportReason,
        description: data.description?.trim() || undefined,
      });
      setFeedback('Reportagem registrada. A equipe administrativa foi notificada.');
      onReported?.();
      setTimeout(() => {
        reset();
        onClose();
      }, 900);
    } catch (error: any) {
      setFeedback(error.message || 'Não foi possível registrar a reportagem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-primary-950/45 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl flex flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-primary-900/40 bg-primary-900 px-6 py-5 text-primary-foreground">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground">
              <ShieldAlert className="h-3.5 w-3.5" />
              Segurança
            </div>
            <h3 className="mt-3 text-xl font-semibold">
              Reportar {reportedUserName}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground/60">
              Contexto: {contextLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 p-2 text-primary-foreground/80 transition-colors hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col flex-1 overflow-hidden">
          <div className="space-y-5 px-6 py-6 overflow-y-auto">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              A reportagem fica disponível para revisão manual e pode gerar observação ou banimento automático conforme recorrência e histórico.
            </div>

            <div className="space-y-3">
              {REASONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setValue('reason', item.value, { shouldValidate: true })}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition-all ${
                    reason === item.value
                      ? 'border-rose-300 bg-rose-50 shadow-sm'
                      : 'border-border bg-card hover:border-input'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{item.label}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{item.helper}</p>
                    </div>
                    <div
                      className={`h-4 w-4 rounded-full border ${
                        reason === item.value
                          ? 'border-rose-500 bg-rose-500'
                          : 'border-input'
                      }`}
                    />
                  </div>
                </button>
              ))}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground/80">
                Descrição complementar {requiresDescription ? '(obrigatória)' : '(opcional)'}
              </label>
              <textarea
                {...register('description')}
                placeholder="Descreva com objetividade o que aconteceu, incluindo horário, contexto e qualquer detalhe relevante."
                className={`min-h-[132px] w-full rounded-2xl border border-border px-4 py-3 text-sm text-foreground/80 outline-none transition-all focus:border-primary-400 focus:ring-4 focus:ring-primary-100 ${
                  errors.description ? '!border-red-400 !ring-red-100' : ''
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
              )}
            </div>

            {feedback && (
              <div className="rounded-2xl border border-border bg-sand-50 px-4 py-3 text-sm text-foreground/80">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                  <span>{feedback}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-sand-200 bg-sand-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-card"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldAlert className="h-4 w-4" />}
              Enviar reportagem
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
