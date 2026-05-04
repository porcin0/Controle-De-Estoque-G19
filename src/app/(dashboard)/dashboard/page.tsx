"use client";

import { useEffect, useState } from "react";
import Header from "@/components/header";
import { useTheme } from "@/components/theme-provider";
import {
    Package,
    AlertTriangle,
    ArrowLeftRight,
    Users,
    ArrowDown,
    ArrowUp,
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";

interface DashboardData {
    totalProdutos: number;
    produtosEstoqueBaixo: number;
    totalMovimentacoes: number;
    totalUsuarios: number;
    movimentacoesRecentes: Array<{
        id: string;
        tipo: string;
        quantidade: number;
        criadoEm: string;
        produto: { nome: string; sku: string };
        usuario: { nome: string };
    }>;
    alertas: Array<{
        id: string;
        nome: string;
        sku: string;
        quantidade: number;
        estoqueMinimo: number;
    }>;
    categoriasChart: Array<{ nome: string; valor: number }>;
    movimentacoes7diasChart: Array<{ dia: string; entradas: number; saidas: number }>;
}

const PIE_COLORS = [
    "oklch(0.55 0.2 250)",   // primary
    "oklch(0.52 0.16 150)",  // success
    "oklch(0.65 0.15 85)",   // warning
    "oklch(0.52 0.2 25)",    // danger
    "oklch(0.55 0.15 300)",  // purple
    "oklch(0.6 0.15 200)",   // teal
];

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const { theme } = useTheme();

    useEffect(() => {
        fetch("/api/dashboard")
            .then((res) => res.json())
            .then(setData)
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-gray-500 dark:text-dark-text-secondary">Carregando...</p>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-gray-500 dark:text-dark-text-secondary">Erro ao carregar dados</p>
            </div>
        );
    }

    const isDark = theme === "dark";
    const textColor = isDark ? "oklch(0.92 0 0)" : "oklch(0.45 0 0)";
    const gridColor = isDark ? "oklch(0.28 0.005 260)" : "oklch(0.92 0 0)";
    const tooltipBg = isDark ? "oklch(0.2 0.005 260)" : "#fff";
    const tooltipBorder = isDark ? "oklch(0.28 0.005 260)" : "oklch(0.92 0 0)";

    const cards = [
        {
            label: "Produtos Ativos",
            valor: data.totalProdutos,
            icon: Package,
            cor: "bg-primary-50 text-primary-600",
        },
        {
            label: "Estoque Baixo",
            valor: data.produtosEstoqueBaixo,
            icon: AlertTriangle,
            cor: data.produtosEstoqueBaixo > 0
                ? "bg-danger-50 text-danger-600"
                : "bg-success-50 text-success-600",
        },
        {
            label: "Movimentações",
            valor: data.totalMovimentacoes,
            icon: ArrowLeftRight,
            cor: "bg-warning-50 text-warning-600",
        },
        {
            label: "Usuários Ativos",
            valor: data.totalUsuarios,
            icon: Users,
            cor: "bg-primary-50 text-primary-600",
        },
    ];

    return (
        <>
            <Header titulo="Dashboard" subtitulo="Visão geral do estoque" />

            {/* Cards resumo */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="bg-white dark:bg-dark-card rounded-lg border border-gray-200 dark:border-dark-border p-5 transition-colors"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-dark-text-secondary">{card.label}</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-dark-text mt-1">
                                    {card.valor}
                                </p>
                            </div>
                            <div className={`p-3 rounded-lg ${card.cor}`}>
                                <card.icon className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Gráfico de Barras — Movimentações 7 dias */}
                <div className="bg-white dark:bg-dark-card rounded-lg border border-gray-200 dark:border-dark-border transition-colors">
                    <div className="px-5 py-4 border-b border-gray-200 dark:border-dark-border">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-dark-text">
                            Movimentações — Últimos 7 Dias
                        </h2>
                    </div>
                    <div className="p-5">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={data.movimentacoes7diasChart} barGap={4}>
                                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                                <XAxis dataKey="dia" tick={{ fill: textColor, fontSize: 12 }} />
                                <YAxis tick={{ fill: textColor, fontSize: 12 }} allowDecimals={false} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: tooltipBg,
                                        border: `1px solid ${tooltipBorder}`,
                                        borderRadius: "8px",
                                        color: textColor,
                                    }}
                                />
                                <Legend wrapperStyle={{ color: textColor, fontSize: 13 }} />
                                <Bar dataKey="entradas" name="Entradas" fill="oklch(0.52 0.16 150)" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="saidas" name="Saídas" fill="oklch(0.52 0.2 25)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Gráfico de Pizza — Produtos por Categoria */}
                <div className="bg-white dark:bg-dark-card rounded-lg border border-gray-200 dark:border-dark-border transition-colors">
                    <div className="px-5 py-4 border-b border-gray-200 dark:border-dark-border">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-dark-text">
                            Produtos por Categoria
                        </h2>
                    </div>
                    <div className="p-5 flex items-center justify-center">
                        {data.categoriasChart.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">Sem dados</p>
                        ) : (
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={data.categoriasChart}
                                        dataKey="valor"
                                        nameKey="nome"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={3}
                                        label={((entry: { nome: string; valor: number }) => `${entry.nome} (${entry.valor})`) as unknown as boolean}
                                    >
                                        {data.categoriasChart.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: tooltipBg,
                                            border: `1px solid ${tooltipBorder}`,
                                            borderRadius: "8px",
                                            color: textColor,
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Movimentações recentes */}
                <div className="bg-white dark:bg-dark-card rounded-lg border border-gray-200 dark:border-dark-border transition-colors">
                    <div className="px-5 py-4 border-b border-gray-200 dark:border-dark-border">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-dark-text">
                            Movimentações Recentes
                        </h2>
                    </div>
                    <div className="p-5">
                        {data.movimentacoesRecentes.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">
                                Nenhuma movimentação registrada
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {data.movimentacoesRecentes.map((mov) => (
                                    <div
                                        key={mov.id}
                                        className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-dark-border last:border-0"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`p-1.5 rounded ${mov.tipo === "ENTRADA"
                                                        ? "bg-success-50 text-success-600"
                                                        : "bg-danger-50 text-danger-600"
                                                    }`}
                                            >
                                                {mov.tipo === "ENTRADA" ? (
                                                    <ArrowDown className="w-4 h-4" />
                                                ) : (
                                                    <ArrowUp className="w-4 h-4" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-dark-text">
                                                    {mov.produto.nome}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-dark-text-secondary">
                                                    {mov.usuario.nome} •{" "}
                                                    {new Date(mov.criadoEm).toLocaleDateString("pt-BR")}
                                                </p>
                                            </div>
                                        </div>
                                        <span
                                            className={`text-sm font-medium ${mov.tipo === "ENTRADA"
                                                    ? "text-success-600"
                                                    : "text-danger-600"
                                                }`}
                                        >
                                            {mov.tipo === "ENTRADA" ? "+" : "-"}
                                            {mov.quantidade}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Alertas de estoque baixo */}
                <div className="bg-white dark:bg-dark-card rounded-lg border border-gray-200 dark:border-dark-border transition-colors">
                    <div className="px-5 py-4 border-b border-gray-200 dark:border-dark-border">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-dark-text">
                            Alertas de Estoque Baixo
                        </h2>
                    </div>
                    <div className="p-5">
                        {data.alertas.length === 0 ? (
                            <p className="text-sm text-gray-400 text-center py-4">
                                Nenhum produto com estoque baixo
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {data.alertas.map((prod) => (
                                    <div
                                        key={prod.id}
                                        className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-dark-border last:border-0"
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-dark-text">
                                                {prod.nome}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-dark-text-secondary">{prod.sku}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-danger-600">
                                                {prod.quantidade} un.
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                Mín: {prod.estoqueMinimo}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
