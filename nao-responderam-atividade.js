"use strict";


/* ==========================================
   ELEMENTOS
========================================== */

const dadosAtividadeNaoResponderam =
  document.getElementById(
    "dadosAtividadeNaoResponderam"
  );

const listaNaoResponderamAtividade =
  document.getElementById(
    "listaNaoResponderamAtividade"
  );


/* ==========================================
   DADOS
========================================== */

let atividadeNaoResponderamAtual =
  null;


/* ==========================================
   DATA LOCAL
========================================== */

function criarDataLocalNaoResponderam(
  dataISO
) {

  const [
    ano,
    mes,
    dia
  ] =
    String(
      dataISO
    )
      .split("-")
      .map(
        Number
      );


  return new Date(
    ano,
    mes - 1,
    dia
  );
}


/* ==========================================
   MÊS CURTO
========================================== */

function formatarMesCurtoNaoResponderam(
  data
) {

  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      month:
        "short"
    }
  )
    .format(
      data
    )
    .replace(
      ".",
      ""
    )
    .toUpperCase();
}


/* ==========================================
   DIA DA SEMANA
========================================== */

function formatarDiaSemanaNaoResponderam(
  data
) {

  const texto =
    new Intl.DateTimeFormat(
      "pt-BR",
      {
        weekday:
          "long"
      }
    )
      .format(
        data
      );


  return (
    texto.charAt(
      0
    ).toUpperCase() +
    texto.slice(
      1
    )
  );
}


/* ==========================================
   HORÁRIO
========================================== */

function removerSegundosNaoResponderam(
  horario
) {

  if (
    !horario
  ) {

    return "";

  }


  return String(
    horario
  ).slice(
    0,
    5
  );
}


/* ==========================================
   TIPO DA ATIVIDADE
========================================== */

function formatarTipoAtividadeNaoResponderam(
  atividade
) {

  if (
    atividade.tipo_atividade ===
    "outros"
  ) {

    return (
      atividade.tipo_outro ||
      "Outros"
    );

  }


  const tipos = {

    gira_principal:
      "Gira Principal",

    gira_desenvolvimento:
      "Gira de Desenvolvimento",

    aula:
      "Aula",

    trabalho_cura:
      "Trabalho de Cura",

    eventos:
      "Eventos",

    obrigacoes:
      "Obrigações"

  };


  return (
    tipos[
      atividade.tipo_atividade
    ] ||
    "Atividade"
  );
}


/* ==========================================
   DATA ATUAL
========================================== */

function obterHojeISONaoResponderam() {

  const agora = new Date();

  const ano =
    agora.getFullYear();


  const mes =
    String(
      agora.getMonth() + 1
    ).padStart(
      2,
      "0"
    );


  const dia =
    String(
      agora.getDate()
    ).padStart(
      2,
      "0"
    );


  return `${ano}-${mes}-${dia}`;
}


/* ==========================================
   VALIDAR USUÁRIO LOGADO
========================================== */

async function validarUsuarioLogadoNaoResponderam() {

  const resultadoSessao =
    await window.supabaseClient.auth
      .getSession();


  if (
    resultadoSessao.error
  ) {

    throw resultadoSessao.error;

  }


  const sessao =
    resultadoSessao.data.session;


  if (
    !sessao
  ) {

    throw new Error(
      "Usuário não autenticado."
    );

  }
}


/* ==========================================
   CARREGAR PRÓXIMA ATIVIDADE
========================================== */

async function carregarAtividadeNaoResponderam() {

  const agora =
    new Date();


  const hojeISO =
    obterHojeISONaoResponderam();


  const resultado =
    await window.supabaseClient
      .from(
        "atividades"
      )
      .select(`
        id,
        titulo,
        data,
        hora_inicio,
        tipo_atividade,
        tipo_outro
      `)
      .gte(
        "data",
        hojeISO
      )
      .order(
        "data",
        {
          ascending:
            true
        }
      )
      .order(
        "hora_inicio",
        {
          ascending:
            true
        }
      );


  if (
    resultado.error
  ) {

    throw resultado.error;

  }


  const atividades =
    resultado.data ||
    [];


  // Manter a atividade do dia até a virada da data,
  // em sincronia com o cartão da tela inicial.
  const proxima = atividades[0];

  if (
    !proxima
  ) {

    atividadeNaoResponderamAtual =
      null;


    dadosAtividadeNaoResponderam.innerHTML =
      `
        <div class="dados-atividade">

          <span>
            Nenhuma próxima atividade disponível.
          </span>

        </div>
      `;


    listaNaoResponderamAtividade.innerHTML =
      `
        <p>
          Nenhuma atividade disponível.
        </p>
      `;


    return;

  }


  atividadeNaoResponderamAtual =
    proxima;


  const data =
    criarDataLocalNaoResponderam(
      proxima.data
    );


  const horario =
    removerSegundosNaoResponderam(
      proxima.hora_inicio
    );


  const tipo =
    formatarTipoAtividadeNaoResponderam(
      proxima
    );


  dadosAtividadeNaoResponderam.innerHTML =
    `
      <div class="data-atividade">

        ${String(
          data.getDate()
        ).padStart(
          2,
          "0"
        )}

        <br>

        ${formatarMesCurtoNaoResponderam(
          data
        )}

      </div>


      <div class="dados-atividade">

        <strong>
          ${tipo}
        </strong>

        <strong>
          ${proxima.titulo}
        </strong>

        <span>

          ${formatarDiaSemanaNaoResponderam(
            data
          )}

          ${
            horario
              ? ` • ${horario}`
              : ""
          }

        </span>

      </div>
    `;
}


/* ==========================================
   FUNÇÕES QUE DEVEM RESPONDER
========================================== */

function obterNomesFuncoesEsperadasNaoResponderam() {

  if (
    !atividadeNaoResponderamAtual
  ) {

    return [];

  }


  if (
    atividadeNaoResponderamAtual
      .tipo_atividade ===
    "gira_principal"
  ) {

    return [
      "Médium Corrente Principal",
      "Médium Principal",
      "Médium em Desenvolvimento"
    ];

  }


  if (
    atividadeNaoResponderamAtual
      .tipo_atividade ===
    "gira_desenvolvimento"
  ) {

    return [
      "Médium em Desenvolvimento"
    ];

  }


  return [];
}


/* ==========================================
   BUSCAR IDs DAS FUNÇÕES
========================================== */

async function buscarFuncoesEsperadasNaoResponderam() {

  const nomes =
    obterNomesFuncoesEsperadasNaoResponderam();


  if (
    nomes.length === 0
  ) {

    return [];

  }


  const resultado =
    await window.supabaseClient
      .from(
        "funcoes"
      )
      .select(`
        id,
        nome
      `)
      .in(
        "nome",
        nomes
      );


  if (
    resultado.error
  ) {

    throw resultado.error;

  }


  return resultado.data ||
    [];
}


/* ==========================================
   BUSCAR USUÁRIOS DAS FUNÇÕES
========================================== */

async function buscarIdsUsuariosEsperadosNaoResponderam(
  funcoes
) {

  if (
    funcoes.length === 0
  ) {

    return [];

  }


  const idsFuncoes =
    funcoes
      .map(
        (funcao) =>
          funcao.id
      )
      .filter(
        Boolean
      );


  if (
    idsFuncoes.length === 0
  ) {

    return [];

  }


  const resultado =
    await window.supabaseClient
      .from(
        "usuario_funcoes"
      )
      .select(`
        usuario_id,
        funcao_id
      `)
      .in(
        "funcao_id",
        idsFuncoes
      );


  if (
    resultado.error
  ) {

    throw resultado.error;

  }


  return [
    ...new Set(
      (
        resultado.data ||
        []
      )
        .map(
          (item) =>
            item.usuario_id
        )
        .filter(
          Boolean
        )
    )
  ];
}


/* ==========================================
   BUSCAR DADOS DOS USUÁRIOS ESPERADOS
========================================== */

async function buscarUsuariosEsperadosNaoResponderam(
  idsUsuarios
) {

  if (
    idsUsuarios.length === 0
  ) {

    return [];

  }


  const resultado =
    await window.supabaseClient
      .from(
        "usuarios"
      )
      .select(`
        id,
        nome_completo,
        status
      `)
      .in(
        "id",
        idsUsuarios
      );


  if (
    resultado.error
  ) {

    throw resultado.error;

  }


  return (
    resultado.data ||
    []
  )
    .filter(
      (usuario) => {

        const status =
          String(
            usuario.status ||
            ""
          )
            .trim()
            .toLowerCase();


        return (
          status !==
            "inativo" &&
          status !==
            "inactive"
        );

      }
    );
}


/* ==========================================
   BUSCAR QUEM JÁ RESPONDEU
========================================== */

async function buscarIdsUsuariosQueResponderamNaoResponderam() {

  if (
    !atividadeNaoResponderamAtual
  ) {

    return [];

  }


  const resultado =
    await window.supabaseClient
      .from(
        "confirmacoes_presenca"
      )
      .select(`
        usuario_id,
        resposta
      `)
      .eq(
        "atividade_id",
        atividadeNaoResponderamAtual.id
      );


  if (
    resultado.error
  ) {

    throw resultado.error;

  }


  return [
    ...new Set(
      (
        resultado.data ||
        []
      )
        .map(
          (item) =>
            item.usuario_id
        )
        .filter(
          Boolean
        )
    )
  ];
}


/* ==========================================
   MONTAR LISTA DE QUEM NÃO RESPONDEU
========================================== */

async function buscarNaoResponderamAtividade() {
  await TufraPeriodos.carregar();

  const funcoes =
    await buscarFuncoesEsperadasNaoResponderam();


  const idsUsuariosEsperados =
    await buscarIdsUsuariosEsperadosNaoResponderam(
      funcoes
    );


  const usuariosEsperados =
    await buscarUsuariosEsperadosNaoResponderam(
      idsUsuariosEsperados
    );


  const principais = new Set(await buscarIdsUsuariosEsperadosNaoResponderam(funcoes.filter(f=>['Médium Corrente Principal','Médium Principal'].includes(f.nome))));
  const esperadosNoPeriodo = usuariosEsperados.filter(u=> atividadeNaoResponderamAtual.tipo_atividade==='gira_principal'
    ? principais.has(u.id) || TufraPeriodos.participa(u.id,'Banco sábado',atividadeNaoResponderamAtual.data)
    : TufraPeriodos.participa(u.id,'Desenvolvimento',atividadeNaoResponderamAtual.data)!==false);

  const idsQueResponderam =
    await buscarIdsUsuariosQueResponderamNaoResponderam();


  const conjuntoResponderam =
    new Set(
      idsQueResponderam
    );


  return esperadosNoPeriodo
    .filter(
      (usuario) =>
        !conjuntoResponderam.has(
          usuario.id
        )
    )
    .sort(
      (a, b) =>
        String(
          a.nome_completo ||
          ""
        ).localeCompare(
          String(
            b.nome_completo ||
            ""
          ),
          "pt-BR"
        )
    );
}


/* ==========================================
   RENDERIZAR LISTA
========================================== */


let podeEnviarLembreteIndividual = false;

async function carregarPermissaoLembreteIndividual() {
  try {
    const {data,error} = await window.supabaseClient.rpc("gerenciar_lembretes_giras",{p_acao:"autorizado"});
    podeEnviarLembreteIndividual = !error && !!data?.autorizado;
  } catch (_) { podeEnviarLembreteIndividual = false; }
}

function normalizarWhatsappIndividual(valor) {
  let n = String(valor || "").replace(/\D/g,"");
  if (n.length === 10 || n.length === 11) n = "55" + n;
  return /^55[1-9]\d[2-9]\d{7,8}$/.test(n) ? n : "";
}

async function buscarTelefoneLembreteIndividual(id) {
  const client = window.supabaseClient;
  const ficha = await client.from("fichas_associados").select("endereco_contato").eq("usuario_id",id).maybeSingle();
  const celular = normalizarWhatsappIndividual(ficha.data?.endereco_contato?.celular);
  if (celular) return celular;
  const cadastro = await client.from("usuarios").select("telefone").eq("id",id).maybeSingle();
  if (cadastro.error) throw new Error("Não foi possível consultar o telefone deste associado.");
  return normalizarWhatsappIndividual(cadastro.data?.telefone);
}

function mensagemLembreteIndividual(usuario, atividade) {
  const data = criarDataLocalNaoResponderam(atividade.data);
  const amanha = new Date();
  amanha.setDate(amanha.getDate()+1);
  const dia = data.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});
  const quando = atividade.data === obterHojeISONaoResponderam() ? "hoje, dia " : data.toDateString() === amanha.toDateString() ? "amanhã, dia " : "no dia ";
  const hora = removerSegundosNaoResponderam(atividade.hora_inicio);
  const horario = hora ? ", às "+hora.replace(/:00$/,"h").replace(/:/,"h") : "";
  const tipo = formatarTipoAtividadeNaoResponderam(atividade);
  const titulo = String(atividade.titulo || "").trim();
  const nome = String(usuario.nome_completo || "Associado").trim();
  return [
    "Um salve com muita alegria, "+nome+"! 🙏","",
    "Passando para lembrar que "+quando+"*"+dia+horario+"*, teremos nossa atividade: *"+tipo+(titulo?" – "+titulo:"")+"*.","",
    "Verificamos que você ainda não registrou sua resposta no App TUFRA.","",
    "Pedimos, por gentileza, que acesse o aplicativo e confirme sua presença ou justifique sua ausência.","",
    "Contamos com sua colaboração!","","*Axé!* 🤍"
  ].join("\n");
}

function adicionarBotaoLembreteIndividual(linha, usuario) {
  if (!podeEnviarLembreteIndividual) return;
  linha.style.display = "flex";
  linha.style.alignItems = "center";
  linha.style.justifyContent = "space-between";
  linha.style.gap = "8px";
  const nome = document.createElement("span");
  nome.textContent = linha.textContent;
  linha.replaceChildren(nome);
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = "📲";
  botao.title = "Enviar lembrete individual pelo WhatsApp";
  botao.setAttribute("aria-label", "Enviar lembrete pelo WhatsApp para "+nome.textContent);
  botao.style.cssText = "flex-shrink:0;background:#e3f5e9;color:#176c3a;border:1px solid #65ac7d;border-radius:8px;padding:6px 10px;cursor:pointer;font-size:16px";
  botao.addEventListener("click", async () => {
    const aba = window.open("about:blank","_blank");
    botao.disabled = true;
    try {
      const atividade = atividadeNaoResponderamAtual;
      if (!atividade) throw new Error("Nenhuma atividade disponível.");
      const {data,error} = await window.supabaseClient.rpc("gerenciar_lembretes_giras",{p_acao:"autorizado"});
      if (error || !data?.autorizado) throw new Error("Você não tem autorização para enviar lembretes.");
      const respondidos = await buscarIdsUsuariosQueResponderamNaoResponderam();
      if (respondidos.includes(usuario.id)) throw new Error("Este associado já respondeu à atividade.");
      const telefone = await buscarTelefoneLembreteIndividual(usuario.id);
      if (!telefone) {
        botao.title = "Sem telefone válido cadastrado";
        botao.dataset.semTelefone = "1";
        throw new Error("Este associado não possui telefone válido cadastrado.");
      }
      const url = "https://wa.me/"+telefone+"?text="+encodeURIComponent(mensagemLembreteIndividual(usuario,atividade));
      if (aba) aba.location.href = url; else window.location.href = url;
    } catch (erro) {
      aba?.close();
      alert(erro.message || "Não foi possível preparar o lembrete.");
    } finally { botao.disabled = botao.dataset.semTelefone === "1"; }
  });
  linha.appendChild(botao);
}

function renderizarNaoResponderam(
  usuarios
) {

  listaNaoResponderamAtividade.innerHTML =
    "";


  if (
    usuarios.length === 0
  ) {

    listaNaoResponderamAtividade.innerHTML =
      `
        <p>
          Todos já responderam.
        </p>
      `;


    return;

  }


  const resumo =
    document.createElement(
      "p"
    );


  resumo.style.fontWeight =
    "700";


  resumo.style.marginBottom =
    "12px";


  resumo.textContent =
    usuarios.length === 1
      ? "1 pessoa ainda não respondeu."
      : `${usuarios.length} pessoas ainda não responderam.`;


  listaNaoResponderamAtividade.appendChild(
    resumo
  );


  usuarios.forEach(
    (usuario) => {

      const linha =
        document.createElement(
          "div"
        );


      linha.className =
        "item-ausente-atividade";


      linha.textContent =
        usuario.nome_completo ||
        "Associado";


      adicionarBotaoLembreteIndividual(linha, usuario);

      listaNaoResponderamAtividade.appendChild(
        linha
      );

    }
  );
}


/* ==========================================
   CARREGAR LISTA
========================================== */

async function carregarNaoResponderam() {

  const usuarios =
    await buscarNaoResponderamAtividade();


  renderizarNaoResponderam(
    usuarios
  );
}


/* ==========================================
   INICIALIZAÇÃO
========================================== */

async function iniciarTelaNaoResponderam() {

  if (
    !window.supabaseClient
  ) {

    return;

  }


  try {

    await validarUsuarioLogadoNaoResponderam();
    await carregarPermissaoLembreteIndividual();

    await carregarAtividadeNaoResponderam();


    if (
      !atividadeNaoResponderamAtual
    ) {

      return;

    }


    await carregarNaoResponderam();


  } catch (erro) {

    console.error(
      "Erro ao carregar quem não respondeu:",
      erro
    );


    listaNaoResponderamAtividade.innerHTML =
      `
        <p>
          Não foi possível carregar a lista.
        </p>
      `;

  }
}


iniciarTelaNaoResponderam();

/* Compartilhar a relação atual da atividade, sem envio automático. */
document.getElementById('enviarWhatsappAtividade')?.addEventListener('click',async function(){
 const botao=this,aviso=document.getElementById('avisoWhatsappAtividade');
 botao.disabled=true;
 try{
  if(!atividadeNaoResponderamAtual)throw new Error('Não há atividade disponível.');
  const itens=await buscarNaoResponderamAtividade();
  const ordenados=[...itens].sort((a,b)=>String(a.nome_completo||'').localeCompare(String(b.nome_completo||''),'pt-BR',{sensitivity:'base'}));
  const atividade=atividadeNaoResponderamAtual;
  const data=String(atividade.data||'');
  const dataBR=/^\d{4}-\d{2}-\d{2}$/.test(data)?data.slice(8,10)+'/'+data.slice(5,7)+'/'+data.slice(0,4):data;
  const cabecalho='*'+(atividade.titulo||'Atividade')+' — '+dataBR+'*';
  const linhas=ordenados.map(item=>'- '+(item.nome_completo||'Associado'));
  const mensagem=[cabecalho,'','*Não responderam*','',...(linhas.length?linhas:['Nenhum nome nesta relação.'])].join('\n');
  aviso.textContent='';
  const url='https://wa.me/?text='+encodeURIComponent(mensagem);
  const janela=window.open(url,'_blank');
  if(!janela)window.location.href=url;
 }catch(erro){aviso.textContent=erro.message||'Não foi possível preparar a relação.';}
 finally{botao.disabled=false;}
});
