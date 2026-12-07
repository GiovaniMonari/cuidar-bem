'use client';

import { type ReactNode, startTransition, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Award,
  Ban,
  BarChart3,
  BellRing,
  Eye,
  FileWarning,
  LayoutDashboard,
  Loader2,
  MessagesSquare,
  Shield,
  ShieldCheck,
  ShieldOff,
  Siren,
  Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import {
  AdminDashboardResponse,
  AdminLog,
  AdminReportDetailResponse,
  AdminUserDetailResponse,
  AdminUserListItem,
  PlatformReport,
} from '@/types';

type AdminTab = 'overview' | 'users' | 'certifications' | 'reports' | 'logs';

const TABS: Array<{ key: AdminTab; label: string; icon: any }> = [
  { key: 'overview', label: 'Visão geral', icon: LayoutDashboard },
  { key: 'users', label: 'Usuários', icon: Users },
  { key: 'certifications', label: 'Certificações', icon: Award },
  { key: 'reports', label: 'Reports', icon: FileWarning },
  { key: 'logs', label: 'Logs', icon: Shield },
];

const REPORT_REASON_LABELS: Record<string, string> = {
  inappropriate_behavior: 'Comportamento inadequado',
  delay_or_no_show: 'Atraso ou não comparecimento',
  offensive_language: 'Linguagem ofensiva',
  fraud_attempt: 'Tentativa de fraude',
  other: 'Outro',
};

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(null);
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [certificationCaregivers, setCertificationCaregivers] = useState<AdminUserListItem[]>([]);
  const [reports, setReports] = useState<PlatformReport[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserDetail, setSelectedUserDetail] = useState<AdminUserDetailResponse | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [selectedReportDetail, setSelectedReportDetail] = useState<AdminReportDetailResponse | null>(null);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [reportStatusFilter, setReportStatusFilter] = useState('pending');
  const [reportSourceFilter, setReportSourceFilter] = useState('all');
  const [moderationReason, setModerationReason] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [notice, setNotice] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.role !== 'admin') {
      router.push('/agenda');
    }
  }, [authLoading, isAuthenticated, user?.role, router]);

  const loadDashboard = async () => {
    const data = await api.getAdminDashboard();
    setDashboard(data);
  };

  const loadUsers = async () => {
    const params: Record<string, string> = {};
    if (userSearch.trim()) params.search = userSearch.trim();
    if (userRoleFilter !== 'all') params.role = userRoleFilter;
    if (userStatusFilter !== 'all') params.status = userStatusFilter;
    const data = await api.getAdminUsers(params);
    setUsers(data);
    if (data.length === 0) {
      setSelectedUserId(null);
      setSelectedUserDetail(null);
      return;
    }
    if (!selectedUserId || !data.some((entry) => (entry._id || entry.id) === selectedUserId)) {
      setSelectedUserId(data[0]._id || data[0].id);
    }
  };

  const loadReports = async () => {
    const params: Record<string, string> = {};
    if (reportStatusFilter !== 'all') params.status = reportStatusFilter;
    if (reportSourceFilter !== 'all') params.source = reportSourceFilter;
    const data = await api.getAdminReports(params);
    setReports(data);
    if (data.length === 0) {
      setSelectedReportId(null);
      setSelectedReportDetail(null);
      return;
    }
    if (!selectedReportId || !data.some((entry) => entry._id === selectedReportId)) {
      setSelectedReportId(data[0]._id);
    }
  };

  const loadCertificationCaregivers = async () => {
    const data = await api.getAdminUsers({ role: 'caregiver' });
    setCertificationCaregivers(data);
  };

  const loadLogs = async () => {
    const data = await api.getAdminLogs(50);
    setLogs(data);
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    const loadInitial = async () => {
      setInitialLoading(true);
      try {
        await Promise.all([loadDashboard(), loadUsers(), loadCertificationCaregivers(), loadReports(), loadLogs()]);
      } finally {
        setInitialLoading(false);
      }
    };
    loadInitial();
  }, [user?.role]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadUsers().catch(() => undefined);
  }, [user?.role, userSearch, userRoleFilter, userStatusFilter]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadReports().catch(() => undefined);
  }, [user?.role, reportStatusFilter, reportSourceFilter]);

  useEffect(() => {
    if (!selectedUserId || user?.role !== 'admin') return;
    setSelectedUserDetail(null);
    api.getAdminUserDetail(selectedUserId).then(setSelectedUserDetail).catch(() => undefined);
  }, [selectedUserId, user?.role]);

  useEffect(() => {
    if (!selectedReportId || user?.role !== 'admin') return;
    api.getAdminReportDetail(selectedReportId).then(setSelectedReportDetail).catch(() => undefined);
  }, [selectedReportId, user?.role]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    const refreshMs = (dashboard?.refreshWindowSeconds || 20) * 1000;
    const interval = window.setInterval(() => {
      loadDashboard().catch(() => undefined);
      loadLogs().catch(() => undefined);
      loadUsers().catch(() => undefined);
      loadCertificationCaregivers().catch(() => undefined);
      loadReports().catch(() => undefined);
    }, refreshMs);
    return () => window.clearInterval(interval);
  }, [user?.role, dashboard?.refreshWindowSeconds, userSearch, userRoleFilter, userStatusFilter, reportStatusFilter, reportSourceFilter]);

  if (authLoading || initialLoading || !user || user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-3 rounded-full border border-border bg-card px-5 py-3 text-sm font-medium text-muted-foreground shadow-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary-600" />
          Carregando central administrativa...
        </div>
      </div>
    );
  }

  const refreshEverything = async () => {
    await Promise.all([
      loadDashboard(),
      loadUsers(),
      loadCertificationCaregivers(),
      loadReports(),
      loadLogs(),
      selectedUserId ? api.getAdminUserDetail(selectedUserId).then(setSelectedUserDetail) : Promise.resolve(),
      selectedReportId ? api.getAdminReportDetail(selectedReportId).then(setSelectedReportDetail) : Promise.resolve(),
    ]);
  };

  const handleUserAction = async (
    action: 'ban' | 'unban' | 'watchlist' | 'clear_watch',
  ) => {
    if (!selectedUserDetail) return;
    setBusyAction(true);
    setNotice('');
    try {
      await api.updateAdminUserModeration(
        selectedUserDetail.user._id || selectedUserDetail.user.id,
        { action, reason: moderationReason.trim() || undefined },
      );
      setNotice('Status do usuário atualizado com sucesso.');
      setModerationReason('');
      await refreshEverything();
    } catch (error: any) {
      setNotice(error.message || 'Não foi possível atualizar o usuário.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleReviewAction = async (
    action: 'watchlist' | 'ban' | 'dismiss' | 'unban' | 'none',
  ) => {
    if (!selectedReportDetail) return;
    setBusyAction(true);
    setNotice('');
    try {
      const response = await api.reviewAdminReport(selectedReportDetail.report._id, {
        action,
        notes: reviewNotes.trim() || undefined,
      });
      setSelectedReportDetail(response);
      setNotice('Report revisada com sucesso.');
      setReviewNotes('');
      await refreshEverything();
    } catch (error: any) {
      setNotice(error.message || 'Não foi possível revisar a reportagem.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleVerificationAction = async (status: 'approved' | 'rejected') => {
    const caregiver = selectedUserDetail?.caregiverProfile;
    const caregiverId = caregiver?._id || selectedUserDetail?.user._id || selectedUserDetail?.user.id;
    if (!caregiverId) return;
    setBusyAction(true);
    setNotice('');
    try {
      await api.reviewAdminCaregiverVerification(caregiverId, {
        status,
        notes: verificationNotes.trim() || undefined,
      });
      setSelectedUserDetail((current) => current ? {
        ...current,
        caregiverProfile: current.caregiverProfile ? {
          ...current.caregiverProfile,
          professionalVerification: current.caregiverProfile.professionalVerification ? {
            ...current.caregiverProfile.professionalVerification,
            status,
            reviewNotes: verificationNotes.trim() || undefined,
            reviewedAt: new Date().toISOString(),
          } : undefined,
        } : current.caregiverProfile,
      } : current);
      setVerificationNotes('');
      setNotice(status === 'approved' ? 'Formação aprovada.' : 'Formação reprovada.');
      loadCertificationCaregivers().catch(() => undefined);
    } catch (error: any) {
      setNotice(error.message || 'Não foi possível revisar a formação.');
    } finally {
      setBusyAction(false);
    }
  };

  const verificationStatusLabel: Record<string, string> = {
    none: 'Não enviada',
    pending: 'Pendente',
    approved: 'Aprovada',
    rejected: 'Reprovada',
  };

  const selectCertificationCaregiver = async (caregiverUserId: string) => {
    setSelectedUserId(caregiverUserId);
    setSelectedUserDetail(null);
    setNotice('');
    try {
      const detail = await api.getAdminUserDetail(caregiverUserId);
      setSelectedUserDetail(detail);
    } catch (error: any) {
      setNotice(error.message || 'Não foi possível carregar o perfil profissional.');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 overflow-hidden rounded-[32px] border border-border bg-[radial-gradient(circle_at_top_left,_rgba(93,183,159,0.22),_transparent_38%),linear-gradient(135deg,#173a34_0%,#1f4f46_45%,#2a7d6a_100%)] p-6 text-white shadow-xl shadow-soft">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Gestão, segurança e monitoramento
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight">Painel Administrativo</h1>
              <p className="mt-2 max-w-2xl text-sm text-primary-100/85">
                Monitore a plataforma em tempo quase real, revise reportagens, acompanhe contas sensíveis e mantenha a operação sob controle.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MiniKpi label="Online" value={dashboard?.metrics.onlineUsers || 0} tone="emerald" />
              <MiniKpi label="Reports pendentes" value={dashboard?.metrics.pendingReports || 0} tone="amber" />
              <MiniKpi label="Banidos" value={dashboard?.metrics.banned || 0} tone="rose" />
              <MiniKpi label="Observação" value={dashboard?.metrics.watchlist || 0} tone="blue" />
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => startTransition(() => setTab(key))}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all ${tab === key
                  ? 'bg-primary-800 text-primary-foreground shadow-lift'
                  : 'border border-border bg-card text-muted-foreground hover:border-input'
                }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {notice && (
          <div className="mb-6 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground/80 shadow-sm">
            {notice}
          </div>
        )}

        {tab === 'overview' && dashboard && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              <MetricCard title="Cuidadores" value={dashboard.metrics.caregivers} icon={Users} tone="blue" />
              <MetricCard title="Clientes" value={dashboard.metrics.clients} icon={Users} tone="emerald" />
              <MetricCard title="Admins" value={dashboard.metrics.admins} icon={Shield} tone="slate" />
              <MetricCard title="Serviços em andamento" value={dashboard.metrics.inProgressServices} icon={Activity} tone="amber" />
              <MetricCard title="Serviços concluídos" value={dashboard.metrics.completedServices} icon={ShieldCheck} tone="emerald" />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
              <PanelCard title="Crescimento da plataforma" subtitle="Usuários, serviços e reportagens dos últimos 7 dias.">
                <ChartBlock label="Usuários" data={dashboard.growth.users} color="#2a7d6a" />
                <ChartBlock label="Serviços" data={dashboard.growth.services} color="#5db79f" />
                <ChartBlock label="Reportagens" data={dashboard.growth.reports} color="#e97545" />
              </PanelCard>

              <PanelCard title="Alertas e notificações" subtitle="Sinais operacionais que merecem atenção.">
                <div className="space-y-3">
                  {dashboard.notifications.length === 0 && <EmptyState text="Nenhum alerta ativo neste momento." />}
                  {dashboard.notifications.map((notification, index) => (
                    <div key={`${notification.title}-${index}`} className="rounded-2xl border border-border bg-sand-50 p-4">
                      <div className="flex items-start gap-3">
                        <BellRing className="mt-0.5 h-4 w-4 text-amber-500" />
                        <div>
                          <p className="font-semibold text-foreground">{notification.title}</p>
                          <p className="mt-1 text-sm text-muted-foreground">{notification.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <PanelCard title="Motivos mais reportados" subtitle="Últimos 7 dias">
                <div className="space-y-3">
                  {dashboard.topReasons.map((reason) => (
                    <div key={reason.key} className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
                      <span className="text-sm font-medium text-foreground/80">{reason.label}</span>
                      <span className="rounded-full bg-primary-700 px-3 py-1 text-xs font-semibold text-primary-foreground">{reason.total}</span>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard title="Contas monitoradas" subtitle="Banidas e em observação">
                <div className="space-y-3">
                  {dashboard.flaggedUsers.map((flagged) => (
                    <button
                      key={flagged._id || flagged.id}
                      type="button"
                      onClick={() => {
                        startTransition(() => setTab('users'));
                        setSelectedUserId(flagged._id || flagged.id);
                      }}
                      className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-left transition-colors hover:border-input"
                    >
                      <p className="font-semibold text-foreground">{flagged.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{flagged.email}</p>
                      <div className="mt-3">
                        <StatusBadge status={flagged.moderationStatus || 'active'} />
                      </div>
                    </button>
                  ))}
                </div>
              </PanelCard>

              <PanelCard title="Ações recentes" subtitle="Últimos eventos administrativos">
                <div className="space-y-3">
                  {dashboard.logs.map((log) => (
                    <div key={log._id} className="rounded-2xl border border-border bg-card px-4 py-3">
                      <p className="text-sm font-semibold text-foreground">{log.description}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(log.createdAt)}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <PanelCard title="Gestão de usuários" subtitle="Busca, filtros, status e sinalização de risco.">
              <div className="mb-4 grid gap-3 md:grid-cols-3">
                <input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Buscar por nome, email ou telefone" className="rounded-2xl border border-border px-4 py-3 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100 md:col-span-2" />
                <div className="grid grid-cols-2 gap-3">
                  <select value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)} className="rounded-2xl border border-border px-3 py-3 text-sm">
                    <option value="all">Todos papéis</option>
                    <option value="client">Clientes</option>
                    <option value="caregiver">Cuidadores</option>
                    <option value="admin">Admins</option>
                  </select>
                  <select value={userStatusFilter} onChange={(e) => setUserStatusFilter(e.target.value)} className="rounded-2xl border border-border px-3 py-3 text-sm">
                    <option value="all">Todos status</option>
                    <option value="active">Ativo</option>
                    <option value="watchlist">Observação</option>
                    <option value="banned">Banido</option>
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                {users.map((entry) => (
                  <button key={entry._id || entry.id} type="button" onClick={() => setSelectedUserId(entry._id || entry.id)} className={`w-full rounded-2xl border px-4 py-4 text-left transition-all ${selectedUserId === (entry._id || entry.id) ? 'border-primary-800 bg-primary-800 text-primary-foreground' : 'border-border bg-card hover:border-input'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{entry.name}</p>
                        <p className={`mt-1 text-sm ${selectedUserId === (entry._id || entry.id) ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>{entry.email}</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          <StatusBadge status={entry.moderationStatus || 'active'} />
                          <InlinePill label={entry.role} />
                          <InlinePill label={`${entry.receivedReports} reports`} />
                          <InlinePill label={entry.isOnlineNow ? 'online' : 'offline'} />
                        </div>
                      </div>
                      <div className="text-right text-xs">
                        <p className={selectedUserId === (entry._id || entry.id) ? 'text-primary-100' : 'text-muted-foreground'}>{entry.activeServices} ativos</p>
                        <p className={selectedUserId === (entry._id || entry.id) ? 'text-muted-foreground/60' : 'text-muted-foreground'}>{entry.completedServices} concluídos</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </PanelCard>

            <PanelCard title="Detalhe do usuário" subtitle="Ações rápidas, histórico e reportagens recebidas.">
              {!selectedUserDetail && <EmptyState text="Selecione um usuário para visualizar detalhes." />}
              {selectedUserDetail && (
                <div className="space-y-5">
                  <div className="rounded-3xl border border-border bg-sand-50 p-5">
                    <p className="text-xl font-semibold text-foreground">{selectedUserDetail.user.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{selectedUserDetail.user.email}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <StatusBadge status={selectedUserDetail.user.moderationStatus || 'active'} />
                      <InlinePill label={selectedUserDetail.user.role} />
                      {selectedUserDetail.user.lastSeenAt && <InlinePill label={`Último acesso ${formatDateTime(selectedUserDetail.user.lastSeenAt)}`} />}
                    </div>
                    {(selectedUserDetail.user.banReason || selectedUserDetail.user.moderationReason) && (
                      <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                        {selectedUserDetail.user.banReason || selectedUserDetail.user.moderationReason}
                      </div>
                    )}
                  </div>

                  {selectedUserDetail.user.role === 'caregiver' && selectedUserDetail.caregiverProfile && (
                    <div className="rounded-3xl border border-primary-200 bg-primary-50 p-5">
                      <div className="mb-5 border-b border-primary-200 pb-5">
                        <p className="font-semibold text-primary-950">Certificações declaradas</p>
                        {selectedUserDetail.caregiverProfile.certifications?.length ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {selectedUserDetail.caregiverProfile.certifications.map((certification) => (
                              <span key={certification} className="rounded-full border border-primary-200 bg-card px-3 py-1.5 text-xs font-semibold text-primary-900">
                                {certification}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-sm font-medium text-amber-700">
                            Nenhuma certificação foi declarada.
                          </p>
                        )}
                        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary-700">Serviços oferecidos para conferência</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {selectedUserDetail.caregiverProfile.servicePrices?.filter((service) => service.isAvailable).map((service) => (
                            <span key={service.serviceKey} className="rounded-full bg-primary-100 px-3 py-1.5 text-xs font-medium text-primary-900">
                              {service.serviceKey.replaceAll('_', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-primary-950">Verificação profissional</p>
                          <p className="mt-1 text-sm text-primary-800">
                            Status: {verificationStatusLabel[selectedUserDetail.caregiverProfile.professionalVerification?.status || 'none']}
                          </p>
                        </div>
                        {selectedUserDetail.caregiverProfile.professionalVerification?.documentUrl && (
                          <a
                            href={selectedUserDetail.caregiverProfile.professionalVerification.documentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm font-semibold text-primary-700 underline"
                          >
                            Abrir documento
                          </a>
                        )}
                      </div>
                      {selectedUserDetail.caregiverProfile.professionalVerification?.documentUrl &&
                        selectedUserDetail.caregiverProfile.professionalVerification.status === 'pending' && (
                        <>
                          <textarea
                            value={verificationNotes}
                            onChange={(event) => setVerificationNotes(event.target.value)}
                            placeholder="Observação da análise (opcional)"
                            className="mt-4 min-h-[80px] w-full rounded-2xl border border-primary-200 bg-card px-4 py-3 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
                          />
                          <div className="mt-3 flex flex-wrap gap-3">
                            <ActionButton onClick={() => handleVerificationAction('approved')} busy={busyAction} label="Aprovar formação" tone="emerald" icon={ShieldCheck} />
                            <ActionButton onClick={() => handleVerificationAction('rejected')} busy={busyAction} label="Reprovar formação" tone="rose" icon={Ban} />
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {selectedUserDetail.user.role === 'caregiver' && !selectedUserDetail.caregiverProfile && (
                    <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
                      <p className="font-semibold text-amber-950">Avaliação de certificações</p>
                      <p className="mt-2 text-sm leading-relaxed text-amber-900">
                        Este usuário ainda não possui um perfil profissional de cuidador cadastrado. As certificações e o documento aparecerão aqui depois que o perfil for criado.
                      </p>
                    </div>
                  )}

                  <textarea value={moderationReason} onChange={(e) => setModerationReason(e.target.value)} placeholder="Motivo da ação administrativa" className="min-h-[100px] w-full rounded-2xl border border-border px-4 py-3 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100" />
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <ActionButton onClick={() => handleUserAction('watchlist')} busy={busyAction} label="Colocar em observação" tone="amber" icon={Eye} />
                    <ActionButton onClick={() => handleUserAction('ban')} busy={busyAction} label="Banir conta" tone="rose" icon={Ban} />
                    <ActionButton onClick={() => handleUserAction('unban')} busy={busyAction} label="Reverter banimento" tone="emerald" icon={ShieldOff} />
                    <ActionButton onClick={() => handleUserAction('clear_watch')} busy={busyAction} label="Remover observação" tone="slate" icon={ShieldCheck} />
                  </div>

                  <div className="grid gap-5 xl:grid-cols-2">
                    <div>
                      <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Histórico de atividades</h3>
                      <div className="space-y-3">
                        {selectedUserDetail.activity.map((item) => (
                          <div key={`${item.kind}-${item.id}`} className="rounded-2xl border border-border bg-card px-4 py-3">
                            <p className="font-semibold text-foreground">{item.title}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                            <p className="mt-2 text-xs text-muted-foreground">{formatDateTime(item.timestamp)}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Histórico de reportagens</h3>
                      <div className="space-y-3">
                        {selectedUserDetail.reportsReceived.map((report) => (
                          <button
                            key={report._id}
                            type="button"
                            onClick={() => {
                              startTransition(() => setTab('reports'));
                              setSelectedReportId(report._id);
                            }}
                            className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-left transition-colors hover:border-input"
                          >
                            <p className="font-semibold text-foreground">{REPORT_REASON_LABELS[report.reason] || report.reason}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{report.source === 'chat' ? 'Originado no chat' : 'Originado no pós-serviço'}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <StatusBadge status={report.status} />
                              <InlinePill label={`auto: ${report.autoAction}`} />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </PanelCard>
          </div>
        )}

        {tab === 'certifications' && (
          <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
            <PanelCard title="Fila de certificações" subtitle="Selecione um cuidador para avaliar a formação declarada.">
              <div className="space-y-3">
                {certificationCaregivers.length === 0 && (
                  <EmptyState text="Nenhum cuidador cadastrado para avaliação." />
                )}
                {certificationCaregivers.map((entry) => (
                  <button
                    key={entry._id || entry.id}
                    type="button"
                    onClick={() => selectCertificationCaregiver(entry._id || entry.id)}
                    className={`w-full rounded-2xl border px-4 py-4 text-left transition-all ${selectedUserId === (entry._id || entry.id) ? 'border-primary-800 bg-primary-800 text-primary-foreground' : 'border-border bg-card hover:border-input'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{entry.name}</p>
                        <p className={`mt-1 text-sm ${selectedUserId === (entry._id || entry.id) ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>{entry.email}</p>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                        Avaliar
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </PanelCard>

            <PanelCard title="Avaliação da certificação" subtitle="Compare as certificações declaradas com os serviços oferecidos.">
              {!selectedUserDetail?.caregiverProfile && (
                <EmptyState text="Selecione um cuidador na fila para visualizar a certificação." />
              )}
              {selectedUserDetail?.caregiverProfile && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xl font-semibold text-foreground">{selectedUserDetail.user.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{selectedUserDetail.user.email}</p>
                    </div>
                    <span className="rounded-full bg-sand-100 px-3 py-1.5 text-xs font-bold uppercase text-muted-foreground">
                      {verificationStatusLabel[selectedUserDetail.caregiverProfile.professionalVerification?.status || 'none']}
                    </span>
                  </div>

                  <div className="rounded-2xl border border-border bg-sand-50 p-4">
                    <p className="text-sm font-semibold text-foreground/80">Certificações declaradas</p>
                    {selectedUserDetail.caregiverProfile.certifications?.length ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {selectedUserDetail.caregiverProfile.certifications.map((certification) => (
                          <span key={certification} className="rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-foreground/80 ring-1 ring-border">
                            {certification}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-amber-700">Nenhuma certificação declarada.</p>
                    )}
                    <p className="mt-4 text-sm font-semibold text-foreground/80">Serviços oferecidos</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedUserDetail.caregiverProfile.servicePrices?.filter((service) => service.isAvailable).map((service) => (
                        <span key={service.serviceKey} className="rounded-full bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-800">
                          {service.serviceKey.replaceAll('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedUserDetail.caregiverProfile.professionalVerification?.documentUrl ? (
                    <div className="rounded-2xl border border-primary-200 bg-primary-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-primary-950">Documento profissional</p>
                          <p className="mt-1 text-sm text-primary-800">Confira o diploma ou registro enviado.</p>
                        </div>
                        <a href={selectedUserDetail.caregiverProfile.professionalVerification.documentUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary-700 underline">
                          Abrir documento
                        </a>
                      </div>
                      {selectedUserDetail.caregiverProfile.professionalVerification.status === 'pending' && (
                        <>
                          <textarea
                            value={verificationNotes}
                            onChange={(event) => setVerificationNotes(event.target.value)}
                            placeholder="Observação da avaliação (opcional)"
                            className="mt-4 min-h-[80px] w-full rounded-2xl border border-primary-200 bg-card px-4 py-3 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100"
                          />
                          <div className="mt-3 flex flex-wrap gap-3">
                            <ActionButton onClick={() => handleVerificationAction('approved')} busy={busyAction} label="Aprovar certificação" tone="emerald" icon={ShieldCheck} />
                            <ActionButton onClick={() => handleVerificationAction('rejected')} busy={busyAction} label="Reprovar certificação" tone="rose" icon={Ban} />
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                      Nenhum documento foi enviado para avaliação.
                    </div>
                  )}
                </div>
              )}
            </PanelCard>
          </div>
        )}

        {tab === 'reports' && (
          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <PanelCard title="Fila de reportagens" subtitle="Reports do chat e do fluxo pós-serviço.">
              <div className="mb-4 grid grid-cols-2 gap-3">
                <select value={reportStatusFilter} onChange={(e) => setReportStatusFilter(e.target.value)} className="rounded-2xl border border-border px-3 py-3 text-sm">
                  <option value="all">Todos status</option>
                  <option value="pending">Pendentes</option>
                  <option value="under_review">Em revisão</option>
                  <option value="resolved">Resolvidos</option>
                  <option value="dismissed">Descartados</option>
                </select>
                <select value={reportSourceFilter} onChange={(e) => setReportSourceFilter(e.target.value)} className="rounded-2xl border border-border px-3 py-3 text-sm">
                  <option value="all">Todas origens</option>
                  <option value="chat">Chat</option>
                  <option value="service">Pós-serviço</option>
                </select>
              </div>
              <div className="space-y-3">
                {reports.map((report) => (
                  <button key={report._id} type="button" onClick={() => setSelectedReportId(report._id)} className={`w-full rounded-2xl border px-4 py-4 text-left transition-all ${selectedReportId === report._id ? 'border-primary-800 bg-primary-800 text-primary-foreground' : 'border-border bg-card hover:border-input'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{REPORT_REASON_LABELS[report.reason] || report.reason}</p>
                        <p className={`mt-1 text-sm ${selectedReportId === report._id ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>{(report.reporterId as any)?.name} reportou {(report.reportedUserId as any)?.name}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <StatusBadge status={report.status} />
                          <InlinePill label={report.source === 'chat' ? 'chat' : 'pós-serviço'} />
                        </div>
                      </div>
                      <Siren className={`h-5 w-5 ${selectedReportId === report._id ? 'text-rose-300' : 'text-rose-500'}`} />
                    </div>
                  </button>
                ))}
              </div>
            </PanelCard>

            <PanelCard title="Revisão manual" subtitle="Evidências, histórico e decisão administrativa.">
              {!selectedReportDetail && <EmptyState text="Selecione uma reportagem para revisar." />}
              {selectedReportDetail && (
                <div className="space-y-5">
                  <div className="rounded-3xl border border-border bg-sand-50 p-5">
                    <p className="text-xl font-semibold text-foreground">{REPORT_REASON_LABELS[selectedReportDetail.report.reason] || selectedReportDetail.report.reason}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{(selectedReportDetail.report.reporterId as any)?.name} reportou {(selectedReportDetail.report.reportedUserId as any)?.name}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <StatusBadge status={selectedReportDetail.report.status} />
                      <InlinePill label={`auto: ${selectedReportDetail.report.autoAction}`} />
                      <InlinePill label={`score ${selectedReportDetail.report.severityScore?.toFixed?.(1) || selectedReportDetail.report.severityScore || 0}`} />
                    </div>
                    {selectedReportDetail.report.description && (
                      <div className="mt-4 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground/80">
                        {selectedReportDetail.report.description}
                      </div>
                    )}
                  </div>
                  <textarea value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)} placeholder="Notas da revisão manual" className="min-h-[100px] w-full rounded-2xl border border-border px-4 py-3 text-sm outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100" />
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <ActionButton onClick={() => handleReviewAction('watchlist')} busy={busyAction} label="Colocar em observação" tone="amber" icon={Eye} />
                    <ActionButton onClick={() => handleReviewAction('ban')} busy={busyAction} label="Banir conta" tone="rose" icon={Ban} />
                    <ActionButton onClick={() => handleReviewAction('unban')} busy={busyAction} label="Reverter banimento" tone="emerald" icon={ShieldOff} />
                    <ActionButton onClick={() => handleReviewAction('dismiss')} busy={busyAction} label="Descartar report" tone="slate" icon={ShieldCheck} />
                  </div>

                  <div className="grid gap-5 xl:grid-cols-2">
                    <div>
                      <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Evidências do chat</h3>
                      <div className="space-y-3">
                        {selectedReportDetail.evidence.messages.length === 0 && <EmptyState text="Sem mensagens anexadas para esta reportagem." />}
                        {selectedReportDetail.evidence.messages.map((message) => (
                          <div key={message._id} className="rounded-2xl border border-border bg-card px-4 py-3">
                            <p className="font-semibold text-foreground">{message.senderId?.name || 'Usuário'}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{message.content}</p>
                            <p className="mt-2 text-xs text-muted-foreground">{formatDateTime(message.createdAt)}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Histórico relacionado</h3>
                      <div className="space-y-3">
                        {selectedReportDetail.evidence.feedbacks.map((feedback) => (
                          <div key={feedback._id} className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                            <p className="font-semibold text-emerald-900">Relatório assistencial vinculado</p>
                            <p className="mt-1 text-sm text-emerald-800">{feedback.content}</p>
                            <p className="mt-2 text-xs text-emerald-700">{formatDateTime(feedback.createdAt)}</p>
                          </div>
                        ))}
                        {selectedReportDetail.previousReports.map((report) => (
                          <div key={report._id} className="rounded-2xl border border-border bg-card px-4 py-3">
                            <p className="font-semibold text-foreground">{REPORT_REASON_LABELS[report.reason] || report.reason}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{formatDateTime(report.createdAt)}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <StatusBadge status={report.status} />
                              <InlinePill label={report.source} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </PanelCard>
          </div>
        )}

        {tab === 'logs' && (
          <PanelCard title="Logs administrativos" subtitle="Rastro de auditoria das ações do sistema e dos admins.">
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log._id} className="rounded-2xl border border-border bg-card px-4 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{log.description}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{log.actorId?.name || log.actorType}</p>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <p>{formatDateTime(log.createdAt)}</p>
                      <p className="mt-1 uppercase tracking-[0.12em]">{log.action}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </PanelCard>
        )}
      </div>
    </div>
  );
}

function PanelCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[28px] border border-border bg-card p-5 shadow-sm shadow-soft">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
  tone,
}: {
  title: string;
  value: number;
  icon: any;
  tone: 'blue' | 'emerald' | 'amber' | 'slate';
}) {
  const tones = {
    blue: 'bg-primary-50 text-primary-700 border-primary-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    slate: 'bg-sand-100 text-foreground/80 border-border',
  } as const;

  return (
    <div className="rounded-[28px] border border-border bg-card p-5 shadow-sm shadow-soft">
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${tones[tone]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-3xl font-semibold text-foreground">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{title}</p>
    </div>
  );
}

function ChartBlock({
  label,
  data,
  color,
}: {
  label: string;
  data: Array<{ label: string; total: number }>;
  color: string;
}) {
  const max = Math.max(...data.map((item) => item.total), 1);
  const points = data
    .map(
      (item, index) =>
        `${(index / Math.max(data.length - 1, 1)) * 100},${100 - (item.total / max) * 85}`,
    )
    .join(' ');

  return (
    <div className="mb-5 last:mb-0">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground/80">{label}</p>
        <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <BarChart3 className="h-3.5 w-3.5" />
          7 dias
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-sand-50 p-4">
        <svg viewBox="0 0 100 100" className="h-28 w-full overflow-visible">
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="3"
            points={points}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
          {data.map((item) => (
            <span key={item.label}>{item.label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function InlinePill({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-muted-foreground">
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    watchlist: 'border-amber-200 bg-amber-50 text-amber-700',
    banned: 'border-rose-200 bg-rose-50 text-rose-700',
    pending: 'border-amber-200 bg-amber-50 text-amber-700',
    under_review: 'border-primary-200 bg-primary-50 text-primary-700',
    resolved: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dismissed: 'border-border bg-sand-100 text-muted-foreground',
  };

  return (
    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${map[status] || map.active}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

function MiniKpi({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'emerald' | 'amber' | 'rose' | 'blue';
}) {
  const tones = {
    emerald: 'bg-emerald-400/15 text-emerald-100 border-emerald-300/15',
    amber: 'bg-amber-400/15 text-amber-100 border-amber-300/15',
    rose: 'bg-rose-400/15 text-rose-100 border-rose-300/15',
    blue: 'bg-primary-400/15 text-primary-100 border-primary-300/20',
  } as const;

  return (
    <div className={`rounded-2xl border px-4 py-3 ${tones[tone]}`}>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.16em]">{label}</p>
    </div>
  );
}

function ActionButton({
  onClick,
  busy,
  label,
  tone,
  icon: Icon,
}: {
  onClick: () => void;
  busy: boolean;
  label: string;
  tone: 'amber' | 'rose' | 'emerald' | 'slate';
  icon: any;
}) {
  const tones = {
    amber: 'bg-amber-500 hover:bg-amber-600 text-white',
    rose: 'bg-rose-600 hover:bg-rose-700 text-white',
    emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    slate: 'bg-primary-700 hover:bg-primary-800 text-primary-foreground',
  } as const;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${tones[tone]}`}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
      {label}
    </button>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-sand-50 px-4 py-8 text-center text-sm text-muted-foreground">
      <MessagesSquare className="mx-auto mb-3 h-5 w-5 text-muted-foreground/60" />
      {text}
    </div>
  );
}

function formatDateTime(value?: string) {
  if (!value) return 'Sem registro';
  return new Date(value).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
