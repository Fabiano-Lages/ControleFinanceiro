import { store } from "../store/index.ts";
import { IChave } from "../interfaces/IChave.ts";
import { acaoChave } from "../store/actions.ts";
import { mensagem } from "./funcoes.ts";

export interface IConfiguracaoApiCotacoes {
    tokenBrapi: string;
    tokenFinnhub: string;
}

export interface IResultadoCotacao {
    simbolo: string;
    preco: number | null;
    fonte: 'AwesomeAPI' | 'brapi' | 'Finnhub' | 'Local';
    erro?: string;
}

export interface IRespostaLoteCotacoes {
    moedas: Record<string, IResultadoCotacao>;
    ativos: Record<string, IResultadoCotacao>;
}

const CHAVE_STORAGE_CONFIG = 'ftl_financeiro_api_cotacoes';
const URL_AWESOME_API = 'https://economia.awesomeapi.com.br/last';
const URL_BRAPI = 'https://brapi.dev/api/quote';
const URL_FINNHUB = 'https://finnhub.io/api/v1/quote';

interface IAwesomeQuote {
    bid?: string;
    ask?: string;
    code?: string;
    codein?: string;
}

interface IBrapiResult {
    symbol?: string;
    regularMarketPrice?: number;
}

interface IBrapiResponse {
    results?: IBrapiResult[];
}

interface IFinnhubQuote {
    c?: number;
    pc?: number;
}

function normalizarSimbolo(simbolo: string): string {
    return simbolo.trim().toUpperCase();
}

export async function obterConfiguracaoApi(): Promise<IConfiguracaoApiCotacoes> {
    const config: IConfiguracaoApiCotacoes = {
        tokenBrapi: '',
        tokenFinnhub: ''
    };

    try {
        const lista : IChave[] = store.state.chave.chaves;

        if(lista && lista.length == 0) {
            await store.dispatch(acaoChave.LISTA);
        }

        if(lista && lista.length > 0) {
            ["BRAPI", "FinnHub"].forEach(nome => {
                const chave = lista.find(c => c.nome === nome);
                if(chave) {
                    switch(nome) {
                        case "BRAPI":
                            config.tokenBrapi = chave.valor.trim();
                            break;
                        case "FinnHub":
                            config.tokenFinnhub = chave.valor.trim();
                            break;
                    }
                }
            });
        }
    } catch {
        mensagem("Falha", "Falha ao ler configurações da API", "Mantém configuração padrão vazia em caso de erro de leitura");
    }

    return config;
}

export function salvarConfiguracaoApi(config: IConfiguracaoApiCotacoes): void {
    const dados: IConfiguracaoApiCotacoes = {
        tokenBrapi: config.tokenBrapi.trim(),
        tokenFinnhub: config.tokenFinnhub.trim()
    };
    localStorage.setItem(CHAVE_STORAGE_CONFIG, JSON.stringify(dados));
}

/**
 * Consulta taxas de câmbio na AwesomeAPI em relação ao BRL (ex.: ['USD', 'EUR']).
 * Moeda 'BRL' retorna automaticamente 1 sem fazer requisição.
 */
export async function buscarCotacoesMoedas(
    codigosMoeda: string[]
): Promise<Record<string, IResultadoCotacao>> {
    const retorno: Record<string, IResultadoCotacao> = {};
    const unicos = Array.from(new Set(codigosMoeda.map(normalizarSimbolo).filter(Boolean)));
    const paresParaBuscar: string[] = [];

    for (const codigo of unicos) {
        if (codigo === 'BRL') {
            retorno[codigo] = {
                simbolo: 'BRL',
                preco: 1,
                fonte: 'Local'
            };
        } else {
            paresParaBuscar.push(`${codigo}-BRL`);
        }
    }

    if (paresParaBuscar.length > 0) {
        try {
            const url = `${URL_AWESOME_API}/${paresParaBuscar.join(',')}`;
            const resposta = await fetch(url);

            if (!resposta.ok) {
                throw new Error(`HTTP ${resposta.status}`);
            }

            const json = (await resposta.json()) as Record<string, IAwesomeQuote>;

            for (const codigo of unicos) {
                if (codigo !== 'BRL') {
                    const chave = `${codigo}BRL`;
                    const cotacao = json[chave];
                    const valorNumerico = cotacao?.bid ? Number(cotacao.bid) : NaN;

                    retorno[codigo] = Number.isFinite(valorNumerico) && valorNumerico > 0
                        ? { simbolo: codigo, preco: valorNumerico, fonte: 'AwesomeAPI' }
                        : { simbolo: codigo, preco: null, fonte: 'AwesomeAPI', erro: 'Cotação não encontrada' };
                }
            }
        } catch (erro) {
            const msg = erro instanceof Error ? erro.message : 'Falha ao consultar AwesomeAPI';
            for (const codigo of unicos) {
                if (codigo !== 'BRL' && !retorno[codigo]) {
                    retorno[codigo] = { simbolo: codigo, preco: null, fonte: 'AwesomeAPI', erro: msg };
                }
            }
        }
    }

    return retorno;
}

/**
 * Consulta ativos da B3 (ações, FIIs, ETFs, BDRs) na brapi em lote único.
 */
export async function buscarCotacoesB3(
    tickers: string[],
    token?: string
): Promise<Record<string, IResultadoCotacao>> {
    const retorno: Record<string, IResultadoCotacao> = {};
    const unicos = Array.from(new Set(tickers.map(normalizarSimbolo).filter(Boolean)));
    const tokenFinal = (token ?? (await obterConfiguracaoApi()).tokenBrapi).trim();

    if (unicos.length > 0) {
        try {
            const queryToken = tokenFinal ? `?token=${encodeURIComponent(tokenFinal)}` : '';
            const url = `${URL_BRAPI}/${encodeURIComponent(unicos.join(','))}${queryToken}`;
            const resposta = await fetch(url);

            if (!resposta.ok) {
                throw new Error(`HTTP ${resposta.status}`);
            }

            const json = (await resposta.json()) as IBrapiResponse;
            const mapa = new Map<string, number>();

            for (const item of json.results ?? []) {
                if (item.symbol && typeof item.regularMarketPrice === 'number' && item.regularMarketPrice > 0) {
                    mapa.set(normalizarSimbolo(item.symbol), item.regularMarketPrice);
                }
            }

            for (const ticker of unicos) {
                const preco = mapa.get(ticker) ?? null;
                retorno[ticker] = preco !== null
                    ? { simbolo: ticker, preco, fonte: 'brapi' }
                    : { simbolo: ticker, preco: null, fonte: 'brapi', erro: 'Ativo não retornado pela brapi' };
            }
        } catch (erro) {
            const msg = erro instanceof Error ? erro.message : 'Falha ao consultar brapi';
            for (const ticker of unicos) {
                retorno[ticker] = { simbolo: ticker, preco: null, fonte: 'brapi', erro: msg };
            }
        }
    }

    return retorno;
}

/**
 * Consulta stocks, ETFs e REITs americanos no Finnhub (uma requisição por ticker).
 */
export async function buscarCotacoesEUA(
    tickers: string[],
    token?: string
): Promise<Record<string, IResultadoCotacao>> {
    const retorno: Record<string, IResultadoCotacao> = {};
    const unicos = Array.from(new Set(tickers.map(normalizarSimbolo).filter(Boolean)));
    const tokenFinal = (token ?? (await obterConfiguracaoApi()).tokenFinnhub).trim();

    if (unicos.length > 0) {
        if (!tokenFinal) {
            for (const ticker of unicos) {
                retorno[ticker] = {
                    simbolo: ticker,
                    preco: null,
                    fonte: 'Finnhub',
                    erro: 'Token do Finnhub não configurado'
                };
            }
        } else {
            const requisicoes = unicos.map(async (ticker): Promise<IResultadoCotacao> => {
                try {
                    const url = `${URL_FINNHUB}?symbol=${encodeURIComponent(ticker)}&token=${encodeURIComponent(tokenFinal)}`;
                    const resposta = await fetch(url);

                    if (!resposta.ok) {
                        throw new Error(`HTTP ${resposta.status}`);
                    }

                    const json = (await resposta.json()) as IFinnhubQuote;
                    const preco = typeof json.c === 'number' && json.c > 0
                        ? json.c
                        : typeof json.pc === 'number' && json.pc > 0
                            ? json.pc
                            : null;

                    return preco !== null
                        ? { simbolo: ticker, preco, fonte: 'Finnhub' }
                        : { simbolo: ticker, preco: null, fonte: 'Finnhub', erro: 'Preço indisponível' };
                } catch (erro) {
                    return {
                        simbolo: ticker,
                        preco: null,
                        fonte: 'Finnhub',
                        erro: erro instanceof Error ? erro.message : 'Falha ao consultar Finnhub'
                    };
                }
            });

            const resultados = await Promise.allSettled(requisicoes);
            for (let i = 0; i < resultados.length; i++) {
                const res = resultados[i];
                const ticker = unicos[i];

                retorno[ticker] = res.status === 'fulfilled'
                    ? res.value
                    : { simbolo: ticker, preco: null, fonte: 'Finnhub', erro: 'Erro inesperado na requisição' };
            }
        }
    }

    return retorno;
}

/**
 * Orquestra a busca em lote para o ModalAtualizacaoLote.vue.
 */
export async function buscarCotacoesLote(params: {
    moedas: string[];
    tickersB3: string[];
    tickersEUA: string[];
    config?: IConfiguracaoApiCotacoes;
}): Promise<IRespostaLoteCotacoes> {
    const cfg = params.config ?? await obterConfiguracaoApi();

    const [moedas, b3, eua] = await Promise.all([
        buscarCotacoesMoedas(params.moedas),
        buscarCotacoesB3(params.tickersB3, cfg.tokenBrapi),
        buscarCotacoesEUA(params.tickersEUA, cfg.tokenFinnhub)
    ]);

    const retorno: IRespostaLoteCotacoes = {
        moedas,
        ativos: { ...b3, ...eua }
    };

    return retorno;
}