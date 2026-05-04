import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const [
        totalProdutos,
        produtosEstoqueBaixo,
        totalMovimentacoes,
        totalUsuarios,
        movimentacoesRecentes,
        produtosAlerta,
        produtosPorCategoria,
        movimentacoes7dias,
    ] = await Promise.all([
        prisma.product.count({ where: { ativo: true } }),
        prisma.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) as count FROM products
      WHERE ativo = true AND quantidade < estoque_minimo
    `.then((r) => Number(r[0].count)),
        prisma.stockMovement.count(),
        prisma.user.count({ where: { ativo: true } }),
        prisma.stockMovement.findMany({
            take: 5,
            orderBy: { criadoEm: "desc" },
            include: {
                produto: { select: { nome: true, sku: true } },
                usuario: { select: { nome: true } },
            },
        }),
        prisma.product.findMany({
            where: { ativo: true },
            orderBy: { quantidade: "asc" },
            take: 5,
        }),
        // Produtos agrupados por categoria
        prisma.$queryRaw<{ categoria: string; total: bigint }[]>`
      SELECT categoria, COUNT(*) as total FROM products
      WHERE ativo = true
      GROUP BY categoria
      ORDER BY total DESC
    `,
        // Movimentações dos últimos 7 dias agrupadas por dia e tipo
        prisma.$queryRaw<{ dia: string; tipo: string; total: bigint }[]>`
      SELECT
        TO_CHAR(criado_em, 'YYYY-MM-DD') as dia,
        tipo,
        COUNT(*) as total
      FROM stock_movements
      WHERE criado_em >= NOW() - INTERVAL '7 days'
      GROUP BY dia, tipo
      ORDER BY dia
    `,
    ]);

    const alertas = produtosAlerta.filter((p) => p.quantidade < p.estoqueMinimo);

    // Formatar dados para gráficos
    const categoriasChart = produtosPorCategoria.map((c) => ({
        nome: c.categoria,
        valor: Number(c.total),
    }));

    // Montar dados de 7 dias (preencher dias sem dados com 0)
    const hoje = new Date();
    const dias7: { dia: string; entradas: number; saidas: number }[] = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(hoje);
        d.setDate(d.getDate() - i);
        const diaStr = d.toISOString().split("T")[0];
        const diaLabel = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
        const entradas = movimentacoes7dias
            .filter((m) => m.dia === diaStr && m.tipo === "ENTRADA")
            .reduce((acc, m) => acc + Number(m.total), 0);
        const saidas = movimentacoes7dias
            .filter((m) => m.dia === diaStr && m.tipo === "SAIDA")
            .reduce((acc, m) => acc + Number(m.total), 0);
        dias7.push({ dia: diaLabel, entradas, saidas });
    }

    return NextResponse.json({
        totalProdutos,
        produtosEstoqueBaixo,
        totalMovimentacoes,
        totalUsuarios,
        movimentacoesRecentes,
        alertas,
        categoriasChart,
        movimentacoes7diasChart: dias7,
    });
}
