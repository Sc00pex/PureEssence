// Estado do Carrinho (substituindo o backend por enquanto)
let carrinho = [];

function formatarMoeda(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Adiciona produto ao carrinho
function adicionarAoCarrinho(nome, preco, imagem) {
    const itemExistente = carrinho.find(item => item.nome === nome);

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            nome: nome,
            preco: preco,
            imagem: imagem,
            quantidade: 1
        });
    }

    atualizarInterfaceCarrinho();
    mostrarToast(nome + " adicionado ao carrinho!");
}

// Remove item ou diminui quantidade
function alterarQuantidade(nome, mudanca) {
    const item = carrinho.find(item => item.nome === nome);
    if (!item) return;

    item.quantidade += mudanca;

    if (item.quantidade <= 0) {
        carrinho = carrinho.filter(i => i.nome !== nome);
    }

    atualizarInterfaceCarrinho();
}

function removerItem(nome) {
    carrinho = carrinho.filter(i => i.nome !== nome);
    atualizarInterfaceCarrinho();
}

// Atualiza HTML do carrinho lateral e contador
function atualizarInterfaceCarrinho() {
    const container = document.getElementById('cart-items-container');
    const emptyMsg = document.getElementById('cart-empty-msg');
    const totalElement = document.getElementById('cart-total-price');
    const badge = document.getElementById('cart-count');

    // Remove apenas os itens (mantendo a div emptyMsg a salvo)
    const itens = container.querySelectorAll('.cart-item');
    itens.forEach(item => item.remove());

    let total = 0;
    let quantidadeTotal = 0;

    if (carrinho.length === 0) {
        emptyMsg.style.display = 'block';
    } else {
        emptyMsg.style.display = 'none';

        carrinho.forEach(item => {
            total += item.preco * item.quantidade;
            quantidadeTotal += item.quantidade;

            const divItem = document.createElement('div');
            divItem.className = 'cart-item';
            divItem.innerHTML = `
                        <img src="${item.imagem}" alt="${item.nome}" class="cart-item-img">
                        <div class="cart-item-details">
                            <h4 class="cart-item-title">${item.nome}</h4>
                            <div class="cart-item-price">${formatarMoeda(item.preco)}</div>
                            <div class="cart-item-actions">
                                <div class="qty-controls">
                                    <button class="qty-btn" onclick="alterarQuantidade('${item.nome}', -1)">-</button>
                                    <input type="text" class="qty-input" value="${item.quantidade}" readonly>
                                    <button class="qty-btn" onclick="alterarQuantidade('${item.nome}', 1)">+</button>
                                </div>
                                <button class="remove-item" onclick="removerItem('${item.nome}')">Remover</button>
                            </div>
                        </div>
                    `;
            container.appendChild(divItem);
        });
    }

    totalElement.textContent = formatarMoeda(total);
    badge.textContent = quantidadeTotal;

    // Animação de pulsar na badge do carrinho
    badge.classList.remove('pulse-anim');
    void badge.offsetWidth; // Força o reflow para reiniciar a animação
    badge.classList.add('pulse-anim');

    // Esconde badge se zero
    badge.style.display = quantidadeTotal > 0 ? 'flex' : 'none';
}

// Abre/Fecha Carrinho
function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');

    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');

    // Previne scroll do body quando aberto
    if (sidebar.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

// Sistema de Toast Notification
function mostrarToast(mensagem) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="ph ph-check-circle"></i> <span>${mensagem}</span>`;

    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Remover após 3 segundos
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 400); // tempo da transição css
    }, 3000);
}

function finalizarCompra() {
    if (carrinho.length === 0) {
        mostrarToast("Seu carrinho está vazio!");
        return;
    }

    // Calcula o total
    const total = carrinho.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);

    // Preenche o modal
    document.getElementById('modal-total-price').textContent = formatarMoeda(total);

    // Limpa carrinho e atualiza interface
    carrinho = [];
    atualizarInterfaceCarrinho();

    // Fecha o carrinho lateral e abre o modal
    toggleCart();
    document.getElementById('checkout-modal').classList.add('active');
}

function fecharModal() {
    document.getElementById('checkout-modal').classList.remove('active');
}

// Inicialização e Animações de Scroll
document.addEventListener('DOMContentLoaded', () => {
    atualizarInterfaceCarrinho();

    // Adiciona classe reveal aos elementos que devem animar ao rolar
    document.querySelectorAll('.card-produto').forEach(el => el.classList.add('reveal'));
    document.querySelectorAll('.section-title').forEach(el => el.classList.add('reveal'));

    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Desobserva após a animação acontecer uma vez
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => {
        observer.observe(el);
    });
});