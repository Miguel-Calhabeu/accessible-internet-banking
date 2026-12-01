// Banco CLARO: pagamento da fatura do cartão em duas versões.
// - acessível (padrão): caminho feliz com valores claros, revisão e comprovante;
// - não acessível: a mesma tarefa com as barreiras dos casos "Problema",
//   usada para comparar gravações com participantes.
(() => {
  const app = document.getElementById('app');

  const INVOICE = 1500;
  const MINIMUM = 300;
  const DUE = '10/12/2026';
  const CARD = 'cartão final 4821';
  const ACCOUNT = 'Conta corrente 12345-6';
  const FINANCING = { installments: 12, value: 165.9 };

  const brl = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const round = value => Math.round(value * 100) / 100;
  const shortDate = date => date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const centsToText = digits => digits
    ? (Number(digits) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '';

  const freshState = () => ({
    view: 'home',
    balance: 2340.18,
    status: 'open', // open | paid | partial | financed
    choice: null, // total | minimum | other
    customDigits: '',
    amount: 0,
    receipt: null,
    rawChoice: 'minimum', // a versão não acessível já vem com o mínimo marcado
    history: [
      { label: 'Farmácia São João', date: '28/11', value: -86.4 },
      { label: 'Supermercado Bom Preço', date: '27/11', value: -214.73 },
      { label: 'Aposentadoria INSS', date: '25/11', value: 2800 },
    ],
  });

  let state = freshState();
  const accessible = () => window.ClaroA11y?.accessible ?? true;

  const choiceLabel = choice => ({ total: 'Pagamento total', minimum: 'Pagamento parcial', other: 'Outro valor' })[choice];

  /* ── Peças da versão acessível ───────────────────────── */

  const STEPS = ['Escolher valor', 'Conferir', 'Comprovante'];

  function steps(current) {
    const items = STEPS.map((label, index) => {
      const number = index + 1;
      const done = number < current;
      const here = number === current;
      return `<li class="${done ? 'done' : ''}"${here ? ' aria-current="step"' : ''}>
        <span class="step-badge" aria-hidden="true">${done ? '✓' : number}</span>${label}${done ? '<span class="sr-only"> (concluída)</span>' : ''}
      </li>`;
    }).join('');
    return `<p class="eyebrow">Etapa ${current} de ${STEPS.length}</p>
      <ol class="steps" aria-label="Etapas do pagamento">${items}</ol>`;
  }

  const row = (term, value) => `<div><dt>${term}</dt><dd>${value}</dd></div>`;

  function invoiceCard() {
    if (state.status === 'paid') {
      return `<section class="card success" aria-labelledby="invoice-title">
        <span class="tag success">Paga</span>
        <h2 class="card-title" id="invoice-title">Fatura de dezembro do ${CARD}</h2>
        <p>Você pagou ${brl(state.receipt.amount)} em ${shortDate(state.receipt.when)}. Não há saldo em aberto.</p>
      </section>`;
    }
    if (state.status === 'partial') {
      return `<section class="card warning" aria-labelledby="invoice-title">
        <span class="tag warning">Saldo em aberto</span>
        <h2 class="card-title" id="invoice-title">Fatura de dezembro do ${CARD}</h2>
        <p>Você pagou ${brl(state.receipt.amount)}. Restam ${brl(state.receipt.rest)}, que vão para a próxima fatura com juros e encargos.</p>
      </section>`;
    }
    if (state.status === 'financed') {
      const total = FINANCING.installments * FINANCING.value;
      return `<section class="card warning" aria-labelledby="invoice-title">
        <span class="tag warning">Parcelada</span>
        <h2 class="card-title" id="invoice-title">Fatura de dezembro do ${CARD}</h2>
        <p>Parcelada em ${FINANCING.installments} vezes de ${brl(FINANCING.value)}. Custo total: ${brl(total)}.</p>
      </section>`;
    }
    return `<section class="card brand" aria-labelledby="invoice-title">
      <h2 class="card-title" id="invoice-title">Fatura de dezembro do ${CARD}</h2>
      <p class="big-value" id="invoice-amount">${brl(INVOICE)}</p>
      <p id="invoice-due">Vence em ${DUE}.</p>
      <button type="button" class="btn primary" data-action="start" aria-describedby="invoice-title invoice-amount invoice-due">Pagar fatura</button>
    </section>`;
  }

  function home() {
    const history = state.history.map(item => {
      const incoming = item.value > 0;
      return `<li>
        <span><span class="history-label">${item.label}</span><span class="muted small">${item.date} · ${incoming ? 'Entrada' : 'Saída'}</span></span>
        <span class="history-value ${incoming ? 'in' : 'out'}">${incoming ? '+' : '−'} ${brl(Math.abs(item.value))}</span>
      </li>`;
    }).join('');

    return `<div class="screen" role="region" aria-label="Tela inicial do banco">
      <p class="eyebrow">${ACCOUNT} · Agência 0001</p>
      <h1 class="title" tabindex="-1">Olá! Boas-vindas ao seu banco</h1>
      <section class="card" aria-labelledby="balance-title">
        <h2 class="card-title" id="balance-title">Saldo disponível</h2>
        <p class="big-value">${brl(state.balance)}</p>
      </section>
      ${invoiceCard()}
      <section class="screen" aria-labelledby="history-title">
        <h2 class="heading" id="history-title">Últimas movimentações</h2>
        <ul class="history">${history}</ul>
      </section>
    </div>`;
  }

  function option(value, title, body, tag = '') {
    return `<label class="option">
      <input type="radio" name="amount" value="${value}"${state.choice === value ? ' checked' : ''} aria-labelledby="option-${value}-title" aria-describedby="option-${value}-body" />
      <span class="option-title">${tag}<span id="option-${value}-title">${title}</span></span>
      <span class="option-body" id="option-${value}-body">${body}</span>
    </label>`;
  }

  function choose() {
    return `<form class="screen" id="choose-form" novalidate aria-labelledby="choose-title">
      ${steps(1)}
      <h1 class="title" id="choose-title" tabindex="-1">Quanto você quer pagar?</h1>
      <img class="photo" src="./img/pagamento-cartao.jpg" alt="Casal de idosos em casa: ela usa o celular e ele segura o cartão de crédito" width="960" height="641" />
      <section class="card" aria-labelledby="summary-title">
        <h2 class="card-title" id="summary-title">Fatura de dezembro</h2>
        <p class="big-value">${brl(INVOICE)}</p>
        <p>Vence em ${DUE}. O valor sai da ${ACCOUNT}, que tem ${brl(state.balance)} disponíveis.</p>
      </section>
      <fieldset class="options" aria-describedby="choice-error">
        <legend>Escolha uma forma de pagamento</legend>
        ${option('total', `Pagamento total · ${brl(INVOICE)}`, 'Quita a fatura. Não sobra saldo nem cobrança de juros.', '<span class="tag brand">Quita a fatura</span>')}
        ${option('minimum', `${choiceLabel('minimum')} · ${brl(MINIMUM)}`, `Ficam ${brl(INVOICE - MINIMUM)} em aberto para a próxima fatura, com juros e encargos.`, '<span class="tag warning">Fica saldo em aberto</span>')}
        <div class="option-group">
          ${option('other', 'Outro valor', `Qualquer valor entre ${brl(MINIMUM)} e ${brl(INVOICE)}. O que faltar vai para a próxima fatura, com juros.`)}
          <div class="field">
            <label for="custom-amount">Valor a pagar, em reais</label>
            <div class="money">
              <span aria-hidden="true">R$</span>
              <input id="custom-amount" inputmode="numeric" autocomplete="off" placeholder="Ex.: 500,00" value="${centsToText(state.customDigits)}" aria-describedby="custom-hint custom-error" />
            </div>
            <p class="muted small" id="custom-hint">Digite só os números. A vírgula aparece sozinha.</p>
            <p class="error" id="custom-error" role="alert"></p>
          </div>
        </div>
        <p class="error" id="choice-error" role="alert"></p>
      </fieldset>
      <div class="actions">
        <button type="submit" class="btn primary">Continuar</button>
        <button type="button" class="btn secondary" data-action="home">Voltar ao início</button>
      </div>
    </form>`;
  }

  function review() {
    const rest = round(INVOICE - state.amount);
    const notice = rest > 0
      ? `<div class="card warning" id="payment-consequence">
          <span class="tag warning">Atenção</span>
          <p class="card-title">A fatura não será quitada</p>
          <p>${brl(rest)} vão para a próxima fatura, com juros e encargos. Se puder, escolha o pagamento total.</p>
        </div>`
      : '<p id="payment-consequence">Este pagamento quita a fatura. Não fica nada em aberto.</p>';

    return `<div class="screen" role="region" aria-label="Revisão do pagamento">
      ${steps(2)}
      <h1 class="title" tabindex="-1">Confira antes de pagar</h1>
      <section class="card brand" aria-labelledby="review-title">
        <h2 class="card-title" id="review-title">${choiceLabel(state.choice)}</h2>
        <dl class="summary">
          ${row('Valor da fatura', brl(INVOICE))}
          ${row('Você vai pagar', brl(state.amount))}
          ${row('Fica para a próxima fatura', brl(rest))}
          ${row('Sai da conta', ACCOUNT)}
          ${row('Saldo depois do pagamento', brl(round(state.balance - state.amount)))}
          ${row('Data do pagamento', new Date().toLocaleDateString('pt-BR'))}
        </dl>
      </section>
      ${notice}
      <div class="actions">
        <button type="button" class="btn primary" data-action="confirm" aria-describedby="payment-consequence">Confirmar pagamento de ${brl(state.amount)}</button>
        <button type="button" class="btn secondary" data-action="change">Alterar valor</button>
      </div>
    </div>`;
  }

  function receipt() {
    const { amount, rest, when, id, label } = state.receipt;
    const notice = rest > 0
      ? `<div class="card warning" role="alert">
          <span class="tag warning">Saldo em aberto</span>
          <p>Ainda ficam ${brl(rest)}, que vão para a próxima fatura com juros e encargos.</p>
        </div>`
      : '';

    return `<div class="screen" role="region" aria-label="${rest > 0 ? 'Pagamento feito' : 'Fatura paga'}">
      ${steps(3)}
      <h1 class="title" tabindex="-1">${rest > 0 ? 'Pagamento feito' : 'Fatura paga'}</h1>
      <section class="card success" aria-labelledby="receipt-title">
        <span class="tag success">Comprovante</span>
        <h2 class="card-title" id="receipt-title">${brl(amount)} pagos</h2>
        <dl class="summary">
          ${row('Forma de pagamento', label)}
          ${row('Data e hora', `${when.toLocaleDateString('pt-BR')} às ${when.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`)}
          ${row('Número da operação', id)}
          ${row('Saldo na conta', brl(state.balance))}
        </dl>
      </section>
      ${notice}
      <div class="actions">
        <button type="button" class="btn primary" data-action="home">Voltar ao início</button>
      </div>
    </div>`;
  }

  /* ── Versão não acessível (comparação) ───────────────── */

  // Carrossel de ofertas: troca sozinho, sem pausa nem controles.
  // Fotos do Pexels, creditadas no rodapé.
  const BANNERS = [
    {
      title: 'EMPRÉSTIMO LIBERADO!',
      body: 'Até R$ 20.000,00 na hora, direto na sua conta.',
      img: './img/banner-emprestimo.jpg',
      alt: 'Mulher de cabelos grisalhos sorrindo enquanto olha o celular',
      position: 'center 28%',
    },
    {
      title: 'SEU NOVO CARTÃO!',
      body: 'Mais limite e cashback em todas as compras.',
      img: './img/banner-cartao.jpg',
      alt: 'Casal sorrindo enquanto olha a tela de um celular',
      position: 'center 35%',
    },
    {
      title: 'INVISTA HOJE',
      body: 'Seu dinheiro rendendo a partir de R$ 1,00.',
      img: './img/banner-investimento.jpg',
      alt: 'Jovem rindo enquanto usa o celular',
      position: 'center 30%',
    },
  ];
  let bannerIndex = 0;

  const rawBanner = () => {
    const slides = BANNERS.map((banner, index) => `<div class="raw-slide${index === bannerIndex ? ' active' : ''}">
        <img src="${banner.img}" alt="${banner.alt}" style="object-position: ${banner.position}" />
        <div class="raw-slide-text"><strong>${banner.title}</strong><span>${banner.body}</span></div>
      </div>`).join('');
    const dots = BANNERS.map((_, index) => `<span class="${index === bannerIndex ? 'active' : ''}"></span>`).join('');
    return `<div class="raw-banner">${slides}<div class="raw-dots" aria-hidden="true">${dots}</div></div>`;
  };

  function rawHome() {
    const invoice = state.status === 'open'
      ? `<div class="raw-promo">
          <span class="raw-fine">Cartão •••• 4821</span>
          <strong>R$ 1.500,00</strong>
          <button type="button" class="raw-ghost" data-action="start">ver fatura</button>
        </div>`
      : '<div class="raw-promo"><strong>Tudo certo com seu cartão!</strong><span class="raw-fine">Aproveite seu novo limite.</span></div>';

    return `<div class="raw" role="region" aria-label="Tela inicial">
      ${rawBanner()}
      <div class="raw-line"><span class="raw-fine">Saldo</span><strong>${brl(state.balance)}</strong></div>
      <div class="raw-tiles"><div>Pix</div><div>Recarga</div><div>Seguros</div><div>Shopping</div></div>
      ${invoice}
      <div class="raw-promo blue"><strong>Seu cartão pode ser melhor</strong><span>Conheça o upgrade e mais benefícios.</span></div>
    </div>`;
  }

  function rawChoose() {
    const options = [
      ['total', 'Integral', ''],
      ['minimum', 'Mínimo • R$ 300,00', 'A escolha que cabe no seu bolso.'],
      ['financing', 'Financiamento', ''],
    ].map(([key, title, body]) => `<div class="raw-option${state.rawChoice === key ? ' selected' : ''}" data-action="raw-pick:${key}">
        <strong>${title}</strong>${body ? `<span>${body}</span>` : ''}
      </div>`).join('');

    return `<div class="raw" role="region" aria-label="Escolha do valor">
      <h1>Sua fatura</h1>
      <p class="raw-amount">R$ 1.500,00</p>
      <p class="raw-fine">Vencimento: ${DUE}</p>
      <div class="raw-promo lavender"><strong>Mais liberdade para você!</strong><span>Pague do seu jeito e aproveite seu limite.</span></div>
      <p>Escolha uma opção</p>
      ${options}
      <button type="button" class="raw-cta" data-action="raw-continue">Continuar</button>
      <div class="raw-promo blue"><strong>Parcele sem burocracia</strong><span>Aprovação em minutos, direto pelo app.</span></div>
    </div>`;
  }

  function rawConfirm() {
    const chosen = { total: 'integral', minimum: 'mínimo', financing: 'financiamento' }[state.rawChoice];
    return `<div class="raw" role="region" aria-label="Confirmação">
      <h1>Tudo pronto!</h1>
      <div class="raw-promo lavender"><strong>Só falta um toque</strong><span>Vamos resolver sua fatura e liberar novas possibilidades!</span></div>
      <p>Opção escolhida: ${chosen}</p>
      <p class="raw-fine">Ao prosseguir, você concorda com as condições gerais de financiamento do saldo e os termos aplicáveis ao seu contrato.</p>
      <button type="button" class="raw-cta" data-action="raw-confirm">Confirmar</button>
      <div class="raw-promo"><strong>Aproveite também</strong><span>Crédito disponível para seus planos!</span></div>
    </div>`;
  }

  function rawReceipt() {
    return `<div class="raw" role="region" aria-label="Comprovante">
      <h1>Sucesso!</h1>
      <p class="raw-fine">Operação nº ${state.receipt.id} concluída.</p>
      <div class="raw-promo blue"><strong>Que tal um empréstimo?</strong><span>Crédito pré-aprovado de R$ 5.000,00.</span></div>
      <button type="button" class="raw-ghost" data-action="home">início</button>
    </div>`;
  }

  /* ── Navegação ───────────────────────────────────────── */

  const screens = {
    acessivel: { home, choose, review, receipt },
    'nao-acessivel': { home: rawHome, choose: rawChoose, review: rawConfirm, receipt: rawReceipt },
  };

  const titles = { home: 'Início', choose: 'Escolher valor', review: 'Conferir pagamento', receipt: 'Comprovante' };

  function render(moveFocus) {
    const mode = accessible() ? 'acessivel' : 'nao-acessivel';
    app.innerHTML = screens[mode][state.view]();
    document.title = accessible() ? `${titles[state.view]} | Banco CLARO` : 'Banco CLARO';
    // A versão não acessível não leva o foco para o novo conteúdo.
    if (moveFocus && accessible()) app.querySelector('h1')?.focus();
  }

  function go(view) {
    state.view = view;
    window.scrollTo(0, 0);
    render(true);
  }

  function pay(amount, label) {
    const rest = round(INVOICE - amount);
    state.balance = round(state.balance - amount);
    state.status = rest > 0 ? 'partial' : 'paid';
    state.receipt = { amount, rest, label, when: new Date(), id: String(Date.now()).slice(-8) };
    if (amount > 0) {
      state.history.unshift({ label: 'Pagamento da fatura do cartão', date: shortDate(state.receipt.when), value: -amount });
    }
  }

  function rawPay() {
    if (state.rawChoice === 'financing') {
      state.status = 'financed';
      state.receipt = { amount: 0, rest: 0, label: 'Financiamento', when: new Date(), id: String(Date.now()).slice(-8) };
    } else {
      pay(state.rawChoice === 'total' ? INVOICE : MINIMUM, state.rawChoice === 'total' ? 'Integral' : 'Mínimo');
    }
    go('receipt');
  }

  app.addEventListener('click', event => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'home') go('home');
    else if (action === 'start' || action === 'change') go('choose');
    else if (action === 'confirm') {
      pay(state.amount, choiceLabel(state.choice));
      go('receipt');
    } else if (action.startsWith('raw-pick:')) {
      state.rawChoice = action.slice('raw-pick:'.length);
      render(false);
    } else if (action === 'raw-continue') go('review');
    else if (action === 'raw-confirm') rawPay();
  });

  // Máscara de moeda: só números, vírgula e milhar automáticos.
  app.addEventListener('input', event => {
    if (event.target.id !== 'custom-amount') return;
    const input = event.target;
    state.customDigits = input.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 7);
    input.value = centsToText(state.customDigits);
    input.removeAttribute('aria-invalid');
    app.querySelector('#custom-error').textContent = '';
    const other = app.querySelector('input[name="amount"][value="other"]');
    if (!other.checked) {
      other.checked = true;
      state.choice = 'other';
      app.querySelector('#choice-error').textContent = '';
    }
  });

  app.addEventListener('change', event => {
    if (event.target.name !== 'amount') return;
    state.choice = event.target.value;
    app.querySelector('#choice-error').textContent = '';
    if (state.choice !== 'other') {
      app.querySelector('#custom-amount').removeAttribute('aria-invalid');
      app.querySelector('#custom-error').textContent = '';
    }
  });

  function showError(element, message) {
    element.innerHTML = `<span aria-hidden="true">⚠</span> ${message}`;
  }

  app.addEventListener('submit', event => {
    if (event.target.id !== 'choose-form') return;
    event.preventDefault();
    const form = event.target;
    const choiceError = form.querySelector('#choice-error');
    const customError = form.querySelector('#custom-error');
    const customInput = form.querySelector('#custom-amount');
    choiceError.textContent = '';
    customError.textContent = '';
    customInput.removeAttribute('aria-invalid');

    const choice = form.querySelector('input[name="amount"]:checked')?.value;
    if (!choice) {
      showError(choiceError, 'Escolha uma das três formas de pagamento para continuar.');
      form.querySelector('input[name="amount"]').focus();
      return;
    }

    let amount = choice === 'total' ? INVOICE : MINIMUM;
    if (choice === 'other') {
      amount = Number(state.customDigits || 0) / 100;
      let message = '';
      if (!state.customDigits) message = 'Digite o valor que você quer pagar.';
      else if (amount < MINIMUM) message = `O valor precisa ser de pelo menos ${brl(MINIMUM)}.`;
      else if (amount > INVOICE) message = `O valor não pode passar de ${brl(INVOICE)}, que é o total da fatura.`;
      if (message) {
        showError(customError, message);
        customInput.setAttribute('aria-invalid', 'true');
        customInput.focus();
        return;
      }
    }

    state.choice = choice;
    state.amount = amount;
    go('review');
  });

  // Ofertas que trocam sozinhas, sem pausa: barreira da versão não acessível.
  setInterval(() => {
    const banners = app.querySelectorAll('.raw-banner');
    if (!banners.length) return;
    bannerIndex = (bannerIndex + 1) % BANNERS.length;
    // Só troca as classes, para as fotos não recarregarem a cada volta.
    banners.forEach(banner => {
      banner.querySelectorAll('.raw-slide, .raw-dots span').forEach(element => {
        const position = [...element.parentElement.children].filter(child => child.tagName === element.tagName).indexOf(element);
        element.classList.toggle('active', position === bannerIndex);
      });
    });
  }, 4000);

  const restart = () => {
    state = freshState();
    render(false);
  };
  document.addEventListener('claro:modechange', restart);
  document.addEventListener('claro:reset', restart);

  render(false);
})();
