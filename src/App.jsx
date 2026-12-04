
import { useEffect, useState } from 'react'
import logo from './assets/Logo.png'
import './App.css'

const paginas = [
  'Planejamentos',
  'Projetor de Produtos',
  'Análise de Mercado',
  'Painel Principal',
]

const CHAVE_PROTOTIPOS = 'max-production-prototipos'

const STATUS_PROTOTIPOS = [
  'Em desenvolvimento',
  'Em teste',
  'Aprovado',
]

// Catálogo de ingredientes sugeridos por categoria.
// As listas são sugestões editáveis, não fórmulas definitivas.
const CATALOGO_INGREDIENTES = {
  'Proteínas': [
    { nome: 'Proteína concentrada do soro do leite', quantidade: '25 g' },
    { nome: 'Proteína isolada do soro do leite', quantidade: '25 g' },
    { nome: 'Proteína hidrolisada do soro do leite', quantidade: '25 g' },
    { nome: 'Aroma', quantidade: 'A definir' },
    { nome: 'Edulcorante', quantidade: 'A definir' },
    { nome: 'Lecitina de soja ou girassol', quantidade: 'A definir' },
  ],
  'Creatina': [
    { nome: 'Creatina monohidratada', quantidade: '3 g' },
  ],
  'Pré-treino': [
    { nome: 'Cafeína', quantidade: 'A definir' },
    { nome: 'Beta-alanina', quantidade: 'A definir' },
    { nome: 'L-citrulina', quantidade: 'A definir' },
    { nome: 'Taurina', quantidade: 'A definir' },
    { nome: 'Aroma', quantidade: 'A definir' },
    { nome: 'Edulcorante', quantidade: 'A definir' },
  ],
  'Vitaminas': [
    { nome: 'Vitamina C', quantidade: 'A definir' },
    { nome: 'Vitamina D3', quantidade: 'A definir' },
    { nome: 'Vitamina B12', quantidade: 'A definir' },
    { nome: 'Vitamina B6', quantidade: 'A definir' },
  ],
  'Aminoácidos': [
    { nome: 'L-leucina', quantidade: 'A definir' },
    { nome: 'L-isoleucina', quantidade: 'A definir' },
    { nome: 'L-valina', quantidade: 'A definir' },
    { nome: 'L-glutamina', quantidade: 'A definir' },
    { nome: 'L-arginina', quantidade: 'A definir' },
  ],
  'Outros': [],
}

const CHAVE_VENDAS_MERCADO = 'max-production-vendas-mercado'

const MARCAS_MERCADO = [
  'Growth',
  'Max Titanium',
  'Integralmedica',
  'Black Skull',
  'Dux Nutrition',
  'Probiótica',
  'Adaptogen',
  'Outra marca',
]

const CATEGORIAS_MERCADO = [
  'Whey Protein',
  'Creatina',
  'Pré-treino',
  'Vitaminas',
  'Aminoácidos',
  'Hipercalóricos',
  'Barras e snacks',
  'Outros',
]

function dataLocalISO(data = new Date()) {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function registroDentroDoPeriodo(dataRegistro, periodo, hoje = new Date()) {
  if (!dataRegistro) return false
  const data = new Date(`${dataRegistro}T12:00:00`)
  if (Number.isNaN(data.getTime())) return false

  if (periodo === 'Diário') return dataRegistro === dataLocalISO(hoje)
  if (periodo === 'Semanal') {
    const inicio = new Date(hoje)
    inicio.setHours(0, 0, 0, 0)
    inicio.setDate(inicio.getDate() - 6)
    const fim = new Date(hoje)
    fim.setHours(23, 59, 59, 999)
    return data >= inicio && data <= fim
  }
  if (periodo === 'Mensal') {
    return data.getFullYear() === hoje.getFullYear() && data.getMonth() === hoje.getMonth()
  }
  return data.getFullYear() === hoje.getFullYear()
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function App() {
  const [pagina, setPagina] = useState('Projetor de Produtos')
  const [tema, setTema] = useState('escuro')
  const [mensagem, setMensagem] = useState('')
  const [mensagens, setMensagens] = useState([
    {
      autor: 'Max IA',
      texto: 'Olá! Como posso ajudar no desenvolvimento dos seus produtos hoje?',
    },
  ])

  const [produtos, setProdutos] = useState(() => {
    try {
      const dadosSalvos = localStorage.getItem(CHAVE_PROTOTIPOS)

      if (!dadosSalvos) return []

      const dados = JSON.parse(dadosSalvos)

      return Array.isArray(dados)
        ? dados.map((produto) => ({
            ...produto,
            status: STATUS_PROTOTIPOS.includes(produto.status)
              ? produto.status
              : 'Em desenvolvimento',
            ingredientes: Array.isArray(produto.ingredientes)
              ? produto.ingredientes
              : [],
          }))
        : []
    } catch (erro) {
      console.error('Erro ao recuperar os protótipos:', erro)
      return []
    }
  })

  const [vendasMercado, setVendasMercado] = useState(() => {
    try {
      const salvas = localStorage.getItem(CHAVE_VENDAS_MERCADO)
      const dados = salvas ? JSON.parse(salvas) : []
      return Array.isArray(dados) ? dados : []
    } catch (erro) {
      console.error('Erro ao recuperar os dados de mercado:', erro)
      return []
    }
  })
  const [marcaMercado, setMarcaMercado] = useState('Growth')
  const [categoriaMercado, setCategoriaMercado] = useState('Whey Protein')
  const [periodoMercado, setPeriodoMercado] = useState('Mensal')
  const [filtroMarcaMercado, setFiltroMarcaMercado] = useState('Todas')
  const [filtroCategoriaMercado, setFiltroCategoriaMercado] = useState('Todas')
  const [dataVendaMercado, setDataVendaMercado] = useState(dataLocalISO())
  const [unidadesMercado, setUnidadesMercado] = useState('')
  const [faturamentoMercado, setFaturamentoMercado] = useState('')
  const [fonteMercado, setFonteMercado] = useState('')
  const [confiancaMercado, setConfiancaMercado] = useState('Confirmado')

  // Busca pública de anúncios do Mercado Livre via backend local.
  const [consultaPublica, setConsultaPublica] = useState('creatina suplemento')
  const [resultadosPublicos, setResultadosPublicos] = useState([])
  const [carregandoPublicos, setCarregandoPublicos] = useState(false)
  const [erroPublicos, setErroPublicos] = useState('')
  const [ultimaBuscaPublica, setUltimaBuscaPublica] = useState('')

  const [nome, setNome] = useState('')
  const [categoria, setCategoria] = useState('')
  const [descricao, setDescricao] = useState('')
  const [foto, setFoto] = useState('')
  const [status, setStatus] = useState('Em desenvolvimento')
  const [ingredientes, setIngredientes] = useState([])
  const [ingredienteNome, setIngredienteNome] = useState('')
  const [ingredienteQuantidade, setIngredienteQuantidade] = useState('')
  const [ingredientesSelecionados, setIngredientesSelecionados] = useState([])
  const [quantidadesSugestoes, setQuantidadesSugestoes] = useState({})
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [editandoId, setEditandoId] = useState(null)

  const sugestoesDisponiveis = CATALOGO_INGREDIENTES[categoria] || []

  useEffect(() => {
    try {
      localStorage.setItem(
        CHAVE_PROTOTIPOS,
        JSON.stringify(produtos)
      )
    } catch (erro) {
      console.error('Não foi possível salvar os protótipos:', erro)
      alert(
        'Não foi possível salvar. O armazenamento do navegador pode estar cheio.'
      )
    }
  }, [produtos])

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_VENDAS_MERCADO, JSON.stringify(vendasMercado))
    } catch (erro) {
      console.error('Não foi possível salvar os dados de mercado:', erro)
      alert('Não foi possível salvar os dados de mercado neste navegador.')
    }
  }, [vendasMercado])

  const vendasFiltradas = vendasMercado.filter((registro) => {
    const marcaOk = filtroMarcaMercado === 'Todas' || registro.marca === filtroMarcaMercado
    const categoriaOk = filtroCategoriaMercado === 'Todas' || registro.categoria === filtroCategoriaMercado
    return marcaOk && categoriaOk && registroDentroDoPeriodo(registro.data, periodoMercado)
  })

  const resumoMercado = vendasFiltradas.reduce((total, registro) => ({
    unidades: total.unidades + Number(registro.unidades || 0),
    faturamento: total.faturamento + Number(registro.faturamento || 0),
  }), { unidades: 0, faturamento: 0 })

  const precoMedioMercado = resumoMercado.unidades > 0
    ? resumoMercado.faturamento / resumoMercado.unidades
    : 0

  const coresMarcas = ['#e63946', '#3a86ff', '#ffbe0b', '#8338ec', '#06d6a0', '#fb8500', '#8ecae6', '#f15bb5']
  const vendasPorMarca = Object.values(vendasFiltradas.reduce((grupos, registro) => {
    const marca = registro.marca || 'Outra marca'
    if (!grupos[marca]) grupos[marca] = { marca, unidades: 0, faturamento: 0 }
    grupos[marca].unidades += Number(registro.unidades || 0)
    grupos[marca].faturamento += Number(registro.faturamento || 0)
    return grupos
  }, {})).sort((a, b) => b.faturamento - a.faturamento).map((item, index) => ({ ...item, cor: coresMarcas[index % coresMarcas.length] }))

  const campoParticipacaoMarca = vendasPorMarca.reduce((soma, marca) => soma + marca.faturamento, 0) > 0 ? 'faturamento' : 'unidades'

  const vendasPorData = Object.values(vendasFiltradas.reduce((grupos, registro) => {
    const data = registro.data
    if (!grupos[data]) grupos[data] = { data, unidades: 0, faturamento: 0 }
    grupos[data].unidades += Number(registro.unidades || 0)
    grupos[data].faturamento += Number(registro.faturamento || 0)
    return grupos
  }, {})).sort((a, b) => a.data.localeCompare(b.data)).slice(-12)

  const pontosLinha = vendasPorData.map((item, index) => {
    const maximo = Math.max(...vendasPorData.map((ponto) => ponto.faturamento), 1)
    const x = vendasPorData.length === 1 ? 300 : 42 + (index * 516) / (vendasPorData.length - 1)
    const y = 178 - (item.faturamento / maximo) * 140
    return { ...item, x, y }
  })
  const caminhoLinha = pontosLinha.map((ponto, index) => `${index === 0 ? 'M' : 'L'} ${ponto.x} ${ponto.y}`).join(' ')

  async function buscarDadosPublicos(e) {
    e?.preventDefault()
    const consulta = consultaPublica.trim()
    if (consulta.length < 2) {
      setErroPublicos('Digite pelo menos 2 caracteres para pesquisar.')
      return
    }

    setCarregandoPublicos(true)
    setErroPublicos('')
    try {
      const resposta = await fetch(`http://localhost:3001/api/market-search?q=${encodeURIComponent(consulta)}`)
      const dados = await resposta.json()
      if (!resposta.ok) throw new Error(dados.error || 'Não foi possível consultar a fonte pública.')

      setResultadosPublicos(Array.isArray(dados.results) ? dados.results : [])
      setUltimaBuscaPublica(dados.collectedAt || new Date().toISOString())
    } catch (erro) {
      console.error('Erro na busca pública de mercado:', erro)
      setErroPublicos('Não consegui acessar a busca pública. Confirme se o servidor de dados está rodando no terminal e tente novamente.')
      setResultadosPublicos([])
    } finally {
      setCarregandoPublicos(false)
    }
  }

  function cadastrarVendaMercado(e) {
    e.preventDefault()
    const unidades = Number(unidadesMercado)
    const faturamento = Number(String(faturamentoMercado).replace(',', '.'))

    if (!marcaMercado || !categoriaMercado || !dataVendaMercado || !fonteMercado.trim()) {
      alert('Preencha marca, categoria, data e fonte dos dados.')
      return
    }
    if (!Number.isFinite(unidades) || unidades <= 0 || !Number.isFinite(faturamento) || faturamento < 0) {
      alert('Informe unidades vendidas maiores que zero e um faturamento válido.')
      return
    }

    setVendasMercado((atuais) => [{
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      marca: marcaMercado,
      categoria: categoriaMercado,
      data: dataVendaMercado,
      unidades,
      faturamento,
      fonte: fonteMercado.trim(),
      confianca: confiancaMercado,
      criadoEm: new Date().toISOString(),
    }, ...atuais])

    setUnidadesMercado('')
    setFaturamentoMercado('')
    setFonteMercado('')
    setDataVendaMercado(dataLocalISO())
  }

  function excluirVendaMercado(id) {
    if (!window.confirm('Deseja excluir este registro de mercado?')) return
    setVendasMercado((atuais) => atuais.filter((registro) => registro.id !== id))
  }

  function enviarMensagem(e) {
    e.preventDefault()

    if (!mensagem.trim()) return

    setMensagens([
      ...mensagens,
      { autor: 'Você', texto: mensagem.trim() },
    ])

    setMensagem('')
  }

  function limparFormulario() {
    setNome('')
    setCategoria('')
    setDescricao('')
    setFoto('')
    setStatus('Em desenvolvimento')
    setIngredientes([])
    setIngredienteNome('')
    setIngredienteQuantidade('')
    setIngredientesSelecionados([])
    setQuantidadesSugestoes({})
    setEditandoId(null)
  }

  function abrirNovoPrototipo() {
    if (mostrarFormulario) {
      limparFormulario()
      setMostrarFormulario(false)
      return
    }

    limparFormulario()
    setMostrarFormulario(true)
  }

  function alterarCategoria(novaCategoria) {
    setCategoria(novaCategoria)
    setIngredientesSelecionados([])
    setQuantidadesSugestoes({})
  }

  function selecionarIngrediente(nomeIngrediente, selecionado) {
    setIngredientesSelecionados((atuais) =>
      selecionado
        ? [...new Set([...atuais, nomeIngrediente])]
        : atuais.filter((nomeAtual) => nomeAtual !== nomeIngrediente)
    )
  }

  function alterarQuantidadeSugestao(nomeIngrediente, quantidade) {
    setQuantidadesSugestoes((atuais) => ({
      ...atuais,
      [nomeIngrediente]: quantidade,
    }))
  }

  function adicionarListaIngredientes(lista) {
    const novosIngredientes = lista.filter((item) => {
      if (!item.nome.trim() || !item.quantidade.trim()) return false

      return !ingredientes.some(
        (existente) =>
          existente.nome.toLowerCase() === item.nome.toLowerCase()
      )
    })

    if (novosIngredientes.length === 0) {
      alert('Os ingredientes selecionados já estão na composição ou não possuem dados completos.')
      return
    }

    setIngredientes((atuais) => [
      ...atuais,
      ...novosIngredientes.map((item, indice) => ({
        id: `${Date.now()}-${indice}-${Math.random().toString(36).slice(2, 7)}`,
        nome: item.nome.trim(),
        quantidade: item.quantidade.trim(),
      })),
    ])

    setIngredientesSelecionados([])
  }

  function carregarIngredientesSelecionados() {
    const selecionados = sugestoesDisponiveis
      .filter((item) => ingredientesSelecionados.includes(item.nome))
      .map((item) => ({
        nome: item.nome,
        quantidade: quantidadesSugestoes[item.nome] ?? item.quantidade,
      }))

    adicionarListaIngredientes(selecionados)
  }

  function carregarTodasSugestoes() {
    const todas = sugestoesDisponiveis.map((item) => ({
      nome: item.nome,
      quantidade: quantidadesSugestoes[item.nome] ?? item.quantidade,
    }))

    adicionarListaIngredientes(todas)
  }

  function adicionarIngrediente() {
    if (!ingredienteNome.trim() || !ingredienteQuantidade.trim()) {
      alert('Informe o nome e a quantidade do ingrediente.')
      return
    }

    const jaExiste = ingredientes.some(
      (item) =>
        item.nome.toLowerCase() === ingredienteNome.trim().toLowerCase()
    )

    if (jaExiste) {
      alert('Esse ingrediente já está na composição.')
      return
    }

    setIngredientes((atuais) => [
      ...atuais,
      {
        id: `${Date.now()}-${atuais.length}`,
        nome: ingredienteNome.trim(),
        quantidade: ingredienteQuantidade.trim(),
      },
    ])

    setIngredienteNome('')
    setIngredienteQuantidade('')
  }

  function alterarQuantidadeIngrediente(id, quantidade) {
    setIngredientes((atuais) =>
      atuais.map((item) =>
        item.id === id ? { ...item, quantidade } : item
      )
    )
  }

  function removerIngrediente(id) {
    setIngredientes((atuais) =>
      atuais.filter((ingrediente) => ingrediente.id !== id)
    )
  }

  function cadastrarProduto(e) {
    e.preventDefault()

    if (!nome.trim() || !categoria) return

    if (editandoId !== null) {
      setProdutos((produtosAtuais) =>
        produtosAtuais.map((produto) =>
          produto.id === editandoId
            ? {
                ...produto,
                nome: nome.trim(),
                categoria,
                descricao: descricao.trim(),
                foto,
                status,
                ingredientes,
              }
            : produto
        )
      )
    } else {
      const novoProduto = {
        id: Date.now(),
        nome: nome.trim(),
        categoria,
        descricao: descricao.trim(),
        foto,
        status,
        ingredientes,
      }

      setProdutos((produtosAtuais) => [
        ...produtosAtuais,
        novoProduto,
      ])
    }

    limparFormulario()
    setMostrarFormulario(false)
  }

  function editarProduto(produto) {
    setNome(produto.nome)
    setCategoria(produto.categoria)
    setDescricao(produto.descricao || '')
    setFoto(produto.foto || '')
    setStatus(
      STATUS_PROTOTIPOS.includes(produto.status)
        ? produto.status
        : 'Em desenvolvimento'
    )
    setIngredientes(
      Array.isArray(produto.ingredientes)
        ? produto.ingredientes
        : []
    )
    setIngredienteNome('')
    setIngredienteQuantidade('')
    setIngredientesSelecionados([])
    setQuantidadesSugestoes({})
    setEditandoId(produto.id)
    setMostrarFormulario(true)

    document.querySelector('.product-editor')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function excluirProduto(id) {
    const confirmado = window.confirm(
      'Tem certeza de que deseja excluir este protótipo? Esta ação não pode ser desfeita.'
    )

    if (!confirmado) return

    setProdutos((produtosAtuais) =>
      produtosAtuais.filter((produto) => produto.id !== id)
    )

    if (editandoId === id) {
      limparFormulario()
      setMostrarFormulario(false)
    }
  }

  function selecionarFoto(e) {
    const arquivo = e.target.files?.[0]

    if (!arquivo) return

    if (!arquivo.type.startsWith('image/')) {
      alert('Selecione um arquivo de imagem.')
      e.target.value = ''
      return
    }

    if (arquivo.size > 1024 * 1024) {
      alert('Escolha uma imagem de até 1 MB para facilitar o salvamento.')
      e.target.value = ''
      return
    }

    const leitor = new FileReader()

    leitor.onload = () => {
      if (typeof leitor.result === 'string') {
        setFoto(leitor.result)
      }
    }

    leitor.onerror = () => {
      alert('Não foi possível carregar essa imagem.')
    }

    leitor.readAsDataURL(arquivo)
  }

  return (
    <div className={`app ${tema}`}>
      <header className="topbar">
        <div className="brand">
          <img src={logo} alt="Max Production" className="brand-logo" />
        </div>

        <nav className="navigation">
          {paginas.map((item) => (
            <button
              key={item}
              className={pagina === item ? 'nav-link active' : 'nav-link'}
              onClick={() => setPagina(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <button
          className="theme-button"
          onClick={() =>
            setTema(tema === 'escuro' ? 'apresentacao' : 'escuro')
          }
        >
          {tema === 'escuro' ? '☀ Modo apresentação' : '☾ Modo escuro'}
        </button>
      </header>

      <main className="workspace">
        <section className="content">
          <div className="welcome">
            <span className="eyebrow">MAX PRODUCTION / INTELIGÊNCIA</span>
            <h1>{pagina}</h1>
            <p>
              Desenvolva novas ideias com análises e dados de mercado.
            </p>
          </div>

          {pagina === 'Projetor de Produtos' && (
            <>
              <div className="product-editor">
                <label className="image-upload">
                  {foto ? (
                    <img src={foto} alt="Prévia do produto" />
                  ) : (
                    <>
                      <span className="upload-icon">▧</span>
                      <strong>Adicionar imagem do produto</strong>
                      <small>Selecione uma imagem PNG, JPG ou WEBP</small>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={selecionarFoto}
                  />
                </label>

                <form className="product-form" onSubmit={cadastrarProduto}>
                  <div className="section-heading">
                    <h2>Informações do Produto</h2>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={abrirNovoPrototipo}
                    >
                      {mostrarFormulario ? 'Fechar' : '+ Novo Protótipo'}
                    </button>
                  </div>

                  <label>
                    Nome do produto
                    <input
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Ex.: Whey Premium Max"
                      required
                    />
                  </label>

                  <label>
                    Categoria
                    <select
                      value={categoria}
                      onChange={(e) => alterarCategoria(e.target.value)}
                      required
                    >
                      <option value="">Selecione uma categoria</option>
                      <option value="Proteínas">Proteínas</option>
                      <option value="Creatina">Creatina</option>
                      <option value="Pré-treino">Pré-treino</option>
                      <option value="Vitaminas">Vitaminas</option>
                      <option value="Aminoácidos">Aminoácidos</option>
                      <option value="Outros">Outros</option>
                    </select>
                  </label>

                  <label>
                    Status do protótipo
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      required
                    >
                      {STATUS_PROTOTIPOS.map((opcao) => (
                        <option key={opcao} value={opcao}>
                          {opcao}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Descrição
                    <textarea
                      value={descricao}
                      onChange={(e) => setDescricao(e.target.value)}
                      placeholder="Descreva a proposta do produto..."
                      rows={3}
                    />
                  </label>

                  <div className="section-heading">
                    <h2>Ingredientes e Composição</h2>
                  </div>

                  <div className="ingredient-suggestions">
                    <strong>Sugestões automáticas</strong>

                    {!categoria ? (
                      <p className="muted">
                        Selecione uma categoria para ver os ingredientes disponíveis.
                      </p>
                    ) : sugestoesDisponiveis.length === 0 ? (
                      <p className="muted">
                        Ainda não há sugestões cadastradas para esta categoria. Você pode adicionar ingredientes manualmente.
                      </p>
                    ) : (
                      <>
                        <p className="muted">
                          Selecione os ingredientes que deseja incluir na composição de {categoria}.
                        </p>

                        {sugestoesDisponiveis.map((item) => (
                          <div
                            className="saved-product"
                            key={item.nome}
                          >
                            <div>
                              <label>
                                <input
                                  type="checkbox"
                                  checked={ingredientesSelecionados.includes(item.nome)}
                                  onChange={(e) =>
                                    selecionarIngrediente(item.nome, e.target.checked)
                                  }
                                />
                                {item.nome}
                              </label>

                              <label>
                                Quantidade sugerida
                                <input
                                  value={
                                    quantidadesSugestoes[item.nome] ??
                                    item.quantidade
                                  }
                                  onChange={(e) =>
                                    alterarQuantidadeSugestao(
                                      item.nome,
                                      e.target.value
                                    )
                                  }
                                  placeholder="Ex.: 3 g"
                                />
                              </label>
                            </div>
                          </div>
                        ))}

                        <div className="product-actions">
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={carregarIngredientesSelecionados}
                            disabled={ingredientesSelecionados.length === 0}
                          >
                            Adicionar selecionados
                          </button>

                          <button
                            type="button"
                            className="secondary-button"
                            onClick={carregarTodasSugestoes}
                          >
                            Carregar todas as sugestões
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="section-heading">
                    <h2>Ingrediente personalizado</h2>
                  </div>

                  <label>
                    Nome do ingrediente
                    <input
                      value={ingredienteNome}
                      onChange={(e) => setIngredienteNome(e.target.value)}
                      placeholder="Ex.: Aroma natural"
                    />
                  </label>

                  <label>
                    Quantidade
                    <input
                      value={ingredienteQuantidade}
                      onChange={(e) => setIngredienteQuantidade(e.target.value)}
                      placeholder="Ex.: 3 g, 25 g ou 500 mg"
                    />
                  </label>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={adicionarIngrediente}
                  >
                    + Adicionar ingrediente personalizado
                  </button>

                  {ingredientes.length > 0 && (
                    <div className="ingredient-list">
                      <strong>Composição cadastrada</strong>

                      {ingredientes.map((ingrediente) => (
                        <div
                          className="saved-product"
                          key={ingrediente.id}
                        >
                          <div>
                            <strong>{ingrediente.nome}</strong>

                            <label>
                              Quantidade
                              <input
                                value={ingrediente.quantidade}
                                onChange={(e) =>
                                  alterarQuantidadeIngrediente(
                                    ingrediente.id,
                                    e.target.value
                                  )
                                }
                              />
                            </label>

                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() => removerIngrediente(ingrediente.id)}
                            >
                              Remover
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {mostrarFormulario && (
                    <p className="form-hint">
                      {editandoId !== null
                        ? 'Edite as informações e salve as alterações.'
                        : 'Preencha os dados e clique em cadastrar para criar seu protótipo.'}
                    </p>
                  )}

                  <button className="primary-button" type="submit">
                    {editandoId !== null
                      ? 'Salvar alterações'
                      : 'Cadastrar protótipo'}
                  </button>

                  {editandoId !== null && (
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => {
                        limparFormulario()
                        setMostrarFormulario(false)
                      }}
                    >
                      Cancelar edição
                    </button>
                  )}
                </form>
              </div>

              <div className="insight-grid">
                <article className="insight-card">
                  <span className="insight-symbol green-symbol">↗</span>
                  <div>
                    <h2>Análise Preditiva</h2>
                    <p>
                      Espaço reservado para análise de tendências e oportunidades.
                    </p>
                    <span className="data-label">
                      Aguardando integração de dados
                    </span>
                  </div>
                </article>

                <article className="insight-card">
                  <span className="insight-symbol">▥</span>
                  <div>
                    <h2>Simulação de Mercado</h2>
                    <p>
                      Projeções de demanda serão exibidas quando houver dados
                      disponíveis.
                    </p>
                    <span className="data-label">
                      Sem projeções calculadas
                    </span>
                  </div>
                </article>
              </div>

              <section className="panel product-list">
                <div className="section-heading">
                  <h2>Seus protótipos</h2>
                  <span className="muted">
                    {produtos.length} cadastrados
                  </span>
                </div>

                {produtos.length === 0 ? (
                  <p className="muted">
                    Seus produtos cadastrados aparecerão aqui.
                  </p>
                ) : (
                  produtos.map((produto) => (
                    <article className="saved-product" key={produto.id}>
                      {produto.foto && (
                        <img src={produto.foto} alt="" />
                      )}

                      <div>
                        <strong>{produto.nome}</strong>
                        <small>{produto.categoria}</small>
                        <small>
                          Status: {produto.status || 'Em desenvolvimento'}
                        </small>
                        <p>{produto.descricao || 'Sem descrição.'}</p>

                        {Array.isArray(produto.ingredientes) &&
                          produto.ingredientes.length > 0 && (
                            <div>
                              <strong>Composição:</strong>

                              {produto.ingredientes.map((ingrediente) => (
                                <small key={ingrediente.id}>
                                  {ingrediente.nome} — {ingrediente.quantidade}
                                </small>
                              ))}
                            </div>
                          )}

                        <div className="product-actions">
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => editarProduto(produto)}
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => excluirProduto(produto.id)}
                          >
                            Excluir
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>
            </>
          )}

          {pagina === 'Painel Principal' && (
            <>
              <div className="stats">
                <article className="stat-card">
                  <span>Projetos ativos</span>
                  <strong>00</strong>
                  <small>Projetos em andamento</small>
                </article>

                <article className="stat-card">
                  <span>Produtos cadastrados</span>
                  <strong>{String(produtos.length).padStart(2, '0')}</strong>
                  <small>Protótipos registrados</small>
                </article>

                <article className="stat-card">
                  <span>Alertas de mercado</span>
                  <strong className="red">00</strong>
                  <small>Monitoramento a integrar</small>
                </article>
              </div>

              <section className="panel">
                <h2>Visão geral</h2>
                <p>
                  Ambiente de desenvolvimento da Max Production.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setPagina('Projetor de Produtos')}
                >
                  Abrir Projetor de Produtos
                </button>
              </section>
            </>
          )}

          {pagina === 'Planejamentos' && (
            <section className="panel">
              <h2>Planejamentos</h2>
              <p>
                Aqui vamos organizar projetos, responsáveis, prazos e
                checklists de desenvolvimento.
              </p>

              <div className="empty-state">
                <span>Nenhum planejamento cadastrado.</span>
              </div>
            </section>
          )}

          {pagina === 'Análise de Mercado' && (
            <>
              <section className="panel">
                <div className="section-heading">
                  <h2>Radar público de mercado</h2>
                  <span className="data-label">Consulta online</span>
                </div>
                <p>
                  Pesquise notícias e tendências públicas sobre suplementos e marcas. Cada resultado mostra a fonte, a data de publicação quando disponível e o link original. Esta busca não fornece preços de anúncios nem comprova vendas realizadas.
                </p>
                <form className="product-form" onSubmit={buscarDadosPublicos}>
                  <label>
                    Produto, categoria ou marca
                    <input
                      value={consultaPublica}
                      onChange={(e) => setConsultaPublica(e.target.value)}
                      placeholder="Ex.: Growth creatina ou whey protein"
                    />
                  </label>
                  <button className="primary-button" type="submit" disabled={carregandoPublicos}>
                    {carregandoPublicos ? 'Buscando anúncios...' : 'Buscar dados públicos'}
                  </button>
                  {erroPublicos && <p role="alert" className="notice">{erroPublicos}</p>}
                  {ultimaBuscaPublica && (
                    <small className="muted">
                      Consulta realizada em {new Date(ultimaBuscaPublica).toLocaleString('pt-BR')} · Fonte: Google News RSS
                    </small>
                  )}
                </form>

                {resultadosPublicos.length > 0 ? (
                  <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                    {resultadosPublicos.map((item) => (
                      <article className="saved-product" key={item.id}>
                        {item.thumbnail && (
                          <img src={item.thumbnail} alt="" style={{ width: '76px', height: '76px', objectFit: 'contain' }} />
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong>{item.title}</strong>
                          {item.price != null && (
                            <p style={{ margin: '6px 0' }}>
                              <strong>{formatarMoeda(item.price)}</strong>
                              {item.condition ? <small className="muted"> · {item.condition === 'new' ? 'Novo' : item.condition}</small> : null}
                            </p>
                          )}
                          {item.publishedAt && <small>Publicado em: {new Date(item.publishedAt).toLocaleString('pt-BR')}</small>}
                          <small>Consultado em: {new Date(item.collectedAt || ultimaBuscaPublica).toLocaleString('pt-BR')}</small>
                          <small>Fonte: {item.source || 'Google News RSS'}</small>
                          <div className="product-actions">
                            <a href={item.permalink} target="_blank" rel="noreferrer" className="secondary-button" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
                              Abrir notícia original
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  !carregandoPublicos && !erroPublicos && (
                    <div className="empty-state">
                      <span>Nenhum resultado carregado nesta sessão.</span>
                      <small>Digite uma marca, produto ou assunto e clique em “Buscar dados públicos”.</small>
                    </div>
                  )
                )}
              </section>

              <section className="panel">
                <div className="section-heading">
                  <h2>Radar de vendas por marca</h2>
                  <span className="data-label">Dados cadastrados</span>
                </div>
                <p>
                  Organize os dados por marca, categoria e período. Os indicadores abaixo
                  usam somente registros cadastrados e não representam vendas automáticas do marketplace.
                </p>



                <div className="product-form">
                  <div className="section-heading"><h2>Filtros da análise</h2></div>
                  <label>
                    Marca
                    <select value={filtroMarcaMercado} onChange={(e) => setFiltroMarcaMercado(e.target.value)}>
                      <option value="Todas">Todas as marcas</option>
                      {MARCAS_MERCADO.map((marca) => <option key={marca} value={marca}>{marca}</option>)}
                    </select>
                  </label>
                  <label>
                    Categoria
                    <select value={filtroCategoriaMercado} onChange={(e) => setFiltroCategoriaMercado(e.target.value)}>
                      <option value="Todas">Todas as categorias</option>
                      {CATEGORIAS_MERCADO.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </label>
                  <label>
                    Período
                    <select value={periodoMercado} onChange={(e) => setPeriodoMercado(e.target.value)}>
                      <option>Diário</option>
                      <option>Semanal</option>
                      <option>Mensal</option>
                      <option>Anual</option>
                    </select>
                  </label>
                  <small className="muted">
                    Diário: hoje · Semanal: últimos 7 dias · Mensal: mês atual · Anual: ano atual.
                  </small>
                </div>
              </section>

              <div className="stats">
                <article className="stat-card">
                  <span>Unidades registradas</span>
                  <strong>{resumoMercado.unidades.toLocaleString('pt-BR')}</strong>
                  <small>{periodoMercado}</small>
                </article>
                <article className="stat-card">
                  <span>Faturamento registrado</span>
                  <strong>{formatarMoeda(resumoMercado.faturamento)}</strong>
                  <small>Somente registros filtrados</small>
                </article>
                <article className="stat-card">
                  <span>Preço médio por unidade</span>
                  <strong>{formatarMoeda(precoMedioMercado)}</strong>
                  <small>Faturamento ÷ unidades</small>
                </article>
              </div>

              <div className="market-charts" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px', marginBottom: '22px' }}>
                <section className="panel">
                  <div className="section-heading"><h2>Participação por marca</h2></div>
                  <p className="muted">Participação de cada marca no faturamento registrado no período selecionado; se o faturamento for zero, usa as unidades cadastradas.</p>
                  {vendasPorMarca.length === 0 ? (
                    <div className="empty-state"><span>Sem dados para montar o gráfico.</span><small>Adicione registros de vendas para visualizar a participação de cada marca.</small></div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'center', padding: '18px 0' }}>
                        <div role="img" aria-label="Gráfico de pizza com participação das marcas" style={{ width: '210px', height: '210px', borderRadius: '50%', background: `conic-gradient(${vendasPorMarca.map((item, index) => { const total = vendasPorMarca.reduce((soma, marca) => soma + Number(marca[campoParticipacaoMarca] || 0), 0); const antes = vendasPorMarca.slice(0, index).reduce((soma, marca) => soma + Number(marca[campoParticipacaoMarca] || 0), 0); const inicio = total ? antes / total * 100 : 0; const fim = total ? (antes + Number(item[campoParticipacaoMarca] || 0)) / total * 100 : 100; return `${item.cor} ${inicio}% ${fim}%` }).join(', ')})`, boxShadow: '0 0 0 1px rgba(255,255,255,.08)' }} />
                      </div>
                      <div style={{ display: 'grid', gap: '10px' }}>
                        {vendasPorMarca.map((item) => {
                          const total = vendasPorMarca.reduce((soma, marca) => soma + Number(marca[campoParticipacaoMarca] || 0), 0)
                          const percentual = total ? (Number(item[campoParticipacaoMarca] || 0) / total) * 100 : 0
                          return <div key={item.marca} style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '13px' }}><span style={{ width: '11px', height: '11px', borderRadius: '3px', background: item.cor, flexShrink: 0 }} /><span style={{ flex: 1 }}>{item.marca}</span><strong>{percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</strong><small className="muted">{formatarMoeda(item.faturamento)} · {item.unidades.toLocaleString('pt-BR')} un.</small></div>
                        })}
                      </div>
                    </>
                  )}
                </section>

                <section className="panel">
                  <div className="section-heading"><h2>Crescimento das vendas</h2></div>
                  <p className="muted">Faturamento registrado ao longo do tempo. Até 12 datas mais recentes.</p>
                  {pontosLinha.length < 2 ? (
                    <div className="empty-state"><span>Dados insuficientes para mostrar a evolução.</span><small>Cadastre registros em pelo menos duas datas diferentes para formar a linha de crescimento.</small></div>
                  ) : (
                    <>
                      <div style={{ width: '100%', overflowX: 'auto' }}>
                        <svg viewBox="0 0 600 225" role="img" aria-label="Gráfico de linha do faturamento por data" style={{ display: 'block', width: '100%', minWidth: '280px', height: 'auto', marginTop: '16px' }}>
                          {[38, 73, 108, 143, 178].map((y) => <line key={y} x1="42" y1={y} x2="558" y2={y} stroke="currentColor" opacity="0.12" strokeDasharray="4 5" />)}
                          <path d={`${caminhoLinha} L ${pontosLinha[pontosLinha.length - 1].x} 178 L ${pontosLinha[0].x} 178 Z`} fill="#e63946" opacity="0.12" />
                          <path d={caminhoLinha} fill="none" stroke="#e63946" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                          {pontosLinha.map((ponto) => <g key={ponto.data}><circle cx={ponto.x} cy={ponto.y} r="5" fill="#e63946" stroke="currentColor" strokeWidth="1.5"><title>{new Date(`${ponto.data}T12:00:00`).toLocaleDateString('pt-BR')}: {formatarMoeda(ponto.faturamento)}</title></circle><text x={ponto.x} y={Math.max(18, ponto.y - 12)} textAnchor="middle" fontSize="10" fill="currentColor">{new Intl.NumberFormat('pt-BR', { notation: 'compact', style: 'currency', currency: 'BRL', maximumFractionDigits: 1 }).format(ponto.faturamento)}</text></g>)}
                          {pontosLinha.map((ponto, index) => (index === 0 || index === pontosLinha.length - 1 || index === Math.floor(pontosLinha.length / 2)) ? <text key={`${ponto.data}-label`} x={ponto.x} y="202" textAnchor="middle" fontSize="10" fill="currentColor">{new Date(`${ponto.data}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</text> : null)}
                        </svg>
                      </div>
                      <small className="muted">Cada ponto mostra o faturamento dos registros cadastrados naquela data. A linha não representa vendas automáticas do mercado.</small>
                    </>
                  )}
                </section>
              </div>

              <section className="panel">
                <div className="section-heading">
                  <h2>Registros de mercado</h2>
                  <span className="muted">{vendasFiltradas.length} encontrados</span>
                </div>
                {vendasFiltradas.length === 0 ? (
                  <div className="empty-state">
                    <span>Nenhum registro neste filtro.</span>
                    <small>Cadastre dados de uma fonte confiável para preencher os indicadores.</small>
                  </div>
                ) : (
                  vendasFiltradas.map((registro) => (
                    <article className="saved-product" key={registro.id}>
                      <div>
                        <strong>{registro.marca} — {registro.categoria}</strong>
                        <small>Data: {new Date(`${registro.data}T12:00:00`).toLocaleDateString('pt-BR')}</small>
                        <small>Unidades: {Number(registro.unidades).toLocaleString('pt-BR')} · Faturamento: {formatarMoeda(registro.faturamento)}</small>
                        <small>Fonte: {registro.fonte}</small>
                        <small>Classificação: {registro.confianca}</small>
                        <div className="product-actions">
                          <button type="button" className="secondary-button" onClick={() => excluirVendaMercado(registro.id)}>Excluir registro</button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>

              <div className="notice">
                Importante: os registros ficam salvos neste navegador. Para obter vendas reais diárias, semanais, mensais e anuais de concorrentes, será necessário integrar fontes que forneçam esse dado ou registrar snapshots históricos. Preços e anúncios públicos, isoladamente, não comprovam vendas.
              </div>
            </>
          )}

          <footer>
            MAX PRODUCTION <span>•</span> AMBIENTE DE DESENVOLVIMENTO
          </footer>
        </section>

        <aside className="chat">
          <div className="chat-header">
            <div className="ai-avatar">
              <img src={logo} alt="" />
            </div>

            <div>
              <strong>Chat com a Max IA</strong>
              <small><i /> Interface local ativa</small>
            </div>

            <span className="chat-dots">•••</span>
          </div>

          <div className="chat-body">
            <span className="chat-date">CONVERSA ATUAL</span>

            {mensagens.map((item, index) => (
              <div
                className={`message ${item.autor === 'Você' ? 'user-message' : ''}`}
                key={index}
              >
                <small>{item.autor}</small>
                <p>{item.texto}</p>
              </div>
            ))}

            <div className="chat-note">
              O chat ainda não está conectado a um modelo de IA real.
            </div>
          </div>

          <form className="chat-form" onSubmit={enviarMensagem}>
            <input
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              placeholder="Digite sua mensagem..."
              aria-label="Mensagem para a Max IA"
            />

            <button type="submit" aria-label="Enviar mensagem">↑</button>
          </form>

          <small className="chat-disclaimer">
            MAX IA · PROTÓTIPO LOCAL
          </small>
        </aside>
      </main>
    </div>
  )
}

export default App
