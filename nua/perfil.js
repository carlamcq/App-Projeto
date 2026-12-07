// NUA CARE — Conta de demonstração.
// Não envia e-mails e não realiza autenticação real.
// Utilize apenas informações fictícias.

(() => {
  "use strict";

  const ACCOUNT_KEY = "nua-demo-account-v1";
  const STORAGE_KEY = "nua-demo-routine-v2";

  const $ = (selector) => document.querySelector(selector);

  // VERIFICAR SE EXISTE UMA CONTA DE TESTE

  let account;

  try {
    account = JSON.parse(
      localStorage.getItem(ACCOUNT_KEY) || "null"
    );
  } catch {
    account = null;
  }

  if (!account || !account.email || account.signedIn !== true) {
    window.location.replace("conta.html");
    return;
  }

  // SALVAR INFORMAÇÕES

  function saveAccount() {
    try {
      localStorage.setItem(
        ACCOUNT_KEY,
        JSON.stringify(account)
      );

      return true;
    } catch {
      $("#account-status").textContent =
        "Não foi possível salvar neste navegador.";

      return false;
    }
  }

  // EXIBIR DADOS DA PESSOA

  function renderAccount() {
    $("#welcome-name").textContent = account.name;

    $("#welcome-email").textContent =
      account.email + " · conta de demonstração";

    $("#profile-avatar").textContent =
      account.name.trim().charAt(0).toUpperCase() || "N";

    $("#account-name").value = account.name;
    $("#account-email").value = account.email;
  }

  renderAccount();

  // PREFERÊNCIAS DE NOTIFICAÇÕES

  const notificationDefaults = {
    routine: true,
    news: false,
    consults: true
  };

  account.notifications = {
    ...notificationDefaults,
    ...(account.notifications || {})
  };

  const notificationFields = {
    routine: $("#notify-routine"),
    news: $("#notify-news"),
    consults: $("#notify-consults")
  };

  Object.entries(notificationFields).forEach(([key, input]) => {
    input.checked = Boolean(account.notifications[key]);
  });

  // PRÉVIA DE NOTIFICAÇÕES

  function updateActivity() {
    const count =
      document.querySelectorAll("[data-task]:checked").length;

    const messages = [
      [
        "MEU ESPAÇO",
        "Sua conta de demonstração está pronta. " +
        "Você pode atualizar seu nome e suas percepções."
      ],
      [
        "MINHA ROTINA",
        account.notifications.routine
          ? `Seu ritual de hoje: ${count} de 5 etapas concluídas. Continue no seu ritmo.`
          : "Lembretes de rotina pausados nas preferências."
      ],
      [
        "NOVAS CONEXÕES",
        account.notifications.consults
          ? "Você escolheu acompanhar futuras novidades sobre consultas e especialistas."
          : "Avisos sobre consultas e especialistas desativados."
      ]
    ];

    if (account.notifications.news) {
      messages[2] = [
        "UNIVERSO NUA",
        "Você escolheu acompanhar novidades e conteúdos da NUA."
      ];
    }

    const list = $("#activity-list");
    list.replaceChildren();

    messages.forEach(([title, description]) => {
      const li = document.createElement("li");
      const label = document.createElement("b");
      const detail = document.createElement("span");

      label.textContent = title;
      detail.textContent = description;

      li.append(label, detail);
      list.append(li);
    });
  }

  // ATUALIZAR NOME

  $("#account-form").addEventListener("submit", (event) => {
    event.preventDefault();

    if (!event.currentTarget.reportValidity()) return;

    const name = $("#account-name").value.trim();

    if (name.length < 2) {
      $("#account-status").textContent =
        "Digite um nome com pelo menos 2 caracteres.";
      return;
    }

    account.name = name;

    if (saveAccount()) {
      renderAccount();

      $("#account-status").textContent =
        "Nome atualizado e salvo neste navegador.";
    }
  });

  // SALVAR PREFERÊNCIAS

  $("#notifications-form").addEventListener("submit", (event) => {
    event.preventDefault();

    Object.entries(notificationFields).forEach(([key, input]) => {
      account.notifications[key] = input.checked;
    });

    if (saveAccount()) {
      $("#account-status").textContent =
        "Preferências salvas! Nenhum e-mail ou aviso real será enviado.";

      updateActivity();
    }
  });

  // SAIR DA CONTA
  // Mantém as informações locais para o próximo acesso.

  $("#logout").addEventListener("click", () => {
    account.signedIn = false;

    if (saveAccount()) {
      window.location.assign("conta.html");
    }
  });

  // APAGAR DADOS DA SIMULAÇÃO

  $("#delete-account").addEventListener("click", () => {
    const confirmed = window.confirm(
      "Apagar o perfil, as percepções e o histórico de rotina " +
      "salvos neste navegador? Esta ação não pode ser desfeita."
    );

    if (!confirmed) return;

    try {
      localStorage.removeItem(ACCOUNT_KEY);
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("nua-demo-routine-v1");

      window.location.replace("conta.html");
    } catch {
      $("#account-status").textContent =
        "Não foi possível apagar os dados locais.";
    }
  });

  // ROTINA DIÁRIA

  const boxes = [
    ...document.querySelectorAll("[data-task]")
  ];

  const total = boxes.length;
  const today = new Date();

  const localKey = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");

  const todayKey = localKey(today);

  $("#today").textContent =
    new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long"
    }).format(today);

  // LER HISTÓRICO

  function readHistory() {
    try {
      const stored = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "{}"
      );

      return (
        stored &&
        typeof stored === "object" &&
        stored.days &&
        typeof stored.days === "object"
      )
        ? stored.days
        : {};
    } catch {
      return {};
    }
  }

  let history = readHistory();

  const selectedToday =
    Array.isArray(history[todayKey])
      ? history[todayKey]
      : [];

  boxes.forEach((box) => {
    box.checked = selectedToday.includes(box.dataset.task);
  });

  // MOSTRAR OS ÚLTIMOS SETE DIAS

  function renderWeek() {
    const week = $("#week");
    week.replaceChildren();

    const shortDay =
      new Intl.DateTimeFormat("pt-BR", {
        weekday: "short"
      });

    for (let daysBack = 6; daysBack >= 0; daysBack -= 1) {
      const date = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - daysBack
      );

      const key = localKey(date);

      const complete =
        Array.isArray(history[key]) &&
        history[key].length === total;

      const cell = document.createElement("div");

      cell.className =
        "week-day" +
        (complete ? " completed" : "") +
        (daysBack === 0 ? " today" : "");

      cell.setAttribute(
        "aria-label",
        complete
          ? "Ritual completo no dia " + key
          : "Ritual ainda não completo no dia " + key
      );

      const name = document.createElement("span");

      name.textContent =
        shortDay.format(date).replace(".", "");

      const marker = document.createElement("b");

      marker.textContent =
        complete ? "✓" : String(date.getDate());

      cell.append(name, marker);
      week.appendChild(cell);
    }
  }

  // ATUALIZAR PROGRESSO

  function updateProgress() {
    const selected = boxes
      .filter((box) => box.checked)
      .map((box) => box.dataset.task);

    const count = selected.length;
    const percent = Math.round(count / total * 100);

    $("#routine-counter").textContent =
      count + " de " + total + " etapas";

    $("#progress-percent").textContent =
      percent + "%";

    $("#progress-ring").style.setProperty(
      "--angle",
      percent + "%"
    );

    $("#progress-ring").setAttribute(
      "aria-label",
      percent + "% do ritual de hoje concluído"
    );

    $("#progress-fill").style.width =
      percent + "%";

    $("#progress-track").setAttribute(
      "aria-valuenow",
      String(count)
    );

    $("#routine-message").textContent =
      count === total
        ? "Seu ritual de hoje está completo. Até amanhã!"
        : count > 0
          ? "Cada etapa marcada faz parte da sua constância."
          : "Sua jornada começa com um pequeno passo.";

    history[todayKey] = selected;

    // Manter apenas os últimos registros.

    const keys = Object.keys(history)
      .sort()
      .slice(-35);

    history = Object.fromEntries(
      keys.map((key) => [key, history[key]])
    );

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ days: history })
      );
    } catch {
      // Continua funcionando na sessão atual.
    }

    renderWeek();
    updateActivity();
  }

  boxes.forEach((box) => {
    box.addEventListener("change", updateProgress);
  });

  $("#reset").addEventListener("click", () => {
    boxes.forEach((box) => {
      box.checked = false;
    });

    updateProgress();
  });

  updateProgress();

  // INFORMAÇÕES SOBRE AS FUNCIONALIDADES FUTURAS

  const topics = {
    skin: {
      title: "Seu mapa não é um diagnóstico.",
      text:
        "<p>O perfil reúne sensações percebidas por você. " +
        "Ressecamento, vermelhidão e desconforto podem ter diferentes " +
        "causas e não podem ser diagnosticados por este questionário.</p>" +
        "<p>Em uma versão definitiva, perguntas e orientações seriam " +
        "revisadas por dermatologistas. Se houver dor, lesões, piora ou " +
        "dúvida sobre produtos, busque atendimento profissional.</p>"
    },

    appointment: {
      title: "O cuidado também é acompanhado.",
      text:
        "<p>Esta é a prévia de uma área para encontrar dermatologistas " +
        "parceiros, escolher entre atendimento presencial e on-line " +
        "e acompanhar agendamentos.</p>" +
        "<ul>" +
        "<li>Seleção de profissional habilitado.</li>" +
        "<li>Consulta e horários disponibilizados pelo parceiro.</li>" +
        "<li>Confirmação e histórico vinculados com autorização da pessoa.</li>" +
        "</ul>" +
        "<p><strong>Nenhuma consulta foi marcada:</strong> " +
        "este é apenas o fluxo visual do protótipo.</p>"
    },

    specialist: {
      title: "Um canal para conversar com especialistas.",
      text:
        "<p>Esta tela demonstra a entrada para um atendimento profissional " +
        "futuro. Na versão definitiva, a pessoa poderia selecionar um serviço " +
        "parceiro e iniciar um contato seguro.</p>" +
        "<p>Não há chat ou profissional conectado aqui. " +
        "Nenhuma mensagem ou dado pessoal é enviado.</p>"
    },

    insurance: {
      title: "Seu convênio no mesmo lugar.",
      text:
        "<p>A proposta é conectar a conta NUA a um parceiro autorizado " +
        "para consultar elegibilidade e disponibilidade de consultas, " +
        "quando esse serviço existir.</p>" +
        "<p>Uma implementação real dependeria de acordo com operadoras " +
        "e prestadores, autenticação segura, autorização apropriada " +
        "e proteção de dados pessoais sensíveis.</p>" +
        "<p><strong>Esta tela não solicita número de carteirinha, " +
        "senha ou dados de saúde.</strong></p>"
    },

    loyalty: {
      title: "Pertencer ao círculo NUA.",
      text:
        "<p>O NUA Círculo é uma proposta de relacionamento: " +
        "conteúdos educativos, acesso antecipado a novidades " +
        "e possíveis vantagens em compras, de acordo com regras " +
        "a definir.</p>" +
        "<p>O programa ainda não está ativo. " +
        "Não existem pontos, benefícios ou resgates reais neste protótipo.</p>"
    }
  };

  // ABRIR JANELAS INFORMATIVAS

  const infoDialog = $("#info-dialog");

  document.querySelectorAll("[data-topic]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = topics[button.dataset.topic];

      if (!item) return;

      $("#modal-title").textContent = item.title;

      // São textos fixos definidos neste arquivo.
      $("#modal-body").innerHTML = item.text;

      infoDialog.showModal();
    });
  });

  // PERCEPÇÕES SOBRE A PELE

  const skinDialog = $("#skin-dialog");

  function renderSkin() {
    const choices =
      Array.isArray(account.skin) ? account.skin : [];

    if (!choices.length) return;

    $("#skin-label").textContent =
      "PERCEPÇÕES DE TESTE SALVAS";

    $("#skin-summary").textContent =
      choices.join(" · ");

    $("#skin-description").textContent =
      "Sensações escolhidas no protótipo. " +
      "Não representam diagnóstico ou indicação de tratamento.";
  }

  renderSkin();

  $("#edit-skin").addEventListener("click", () => {
    $("#skin-error").textContent = "";

    const choices =
      Array.isArray(account.skin) ? account.skin : [];

    $("#skin-form")
      .querySelectorAll("input[type=checkbox]")
      .forEach((input) => {
        input.checked = choices.includes(input.value);
      });

    skinDialog.showModal();
  });

  $("#skin-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const choices = [
      ...$("#skin-form").querySelectorAll("input:checked")
    ].map((input) => input.value);

    if (!choices.length) {
      $("#skin-error").textContent =
        "Selecione pelo menos uma percepção.";
      return;
    }

    account.skin = choices;

    if (!saveAccount()) {
      $("#skin-error").textContent =
        "Não foi possível salvar as percepções neste navegador.";
      return;
    }

    renderSkin();
    skinDialog.close();

    $("#skin-summary").scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });

  // FECHAR JANELAS

  for (const dialog of [infoDialog, skinDialog]) {
    dialog.querySelectorAll("[data-close]").forEach((button) => {
      button.addEventListener("click", () => {
        dialog.close();
      });
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  // REPOSIÇÃO DE PRODUTOS: SIMULAÇÃO

  const stockButton = $("#stock");

  stockButton.addEventListener("click", () => {
    const activated =
      stockButton.getAttribute("aria-pressed") !== "true";

    stockButton.setAttribute(
      "aria-pressed",
      String(activated)
    );

    stockButton.textContent =
      activated
        ? "Desativar simulação"
        : "Simular aviso de reposição";

    $("#stock-status").textContent =
      activated
        ? "Simulação ativada nesta tela. " +
          "Não foi registrado e-mail nem criado aviso real."
        : "Nenhuma notificação real será enviada.";
  });

})();